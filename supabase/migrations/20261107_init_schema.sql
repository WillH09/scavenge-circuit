-- ============================================================================
-- Scavenge Circuit
-- Migration: 20261107_init_schema
-- Description: Initial schema, RLS policies, indexes, and appliance seed data.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- Tables
-- ----------------------------------------------------------------------------

create table public.users (
  id uuid primary key references auth.users (id) on delete cascade,
  handle text not null unique,
  avatar_url text,
  bio_trade_link text,
  created_at timestamptz not null default now()
);

comment on table public.users is 'Public profile linked one-to-one with auth.users.';

create table public.inventory (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  component_name text not null,
  category text not null,
  qty integer not null default 1 check (qty >= 0),
  is_public boolean not null default false,
  specs jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

comment on table public.inventory is 'Harvested components owned by a user.';

create table public.appliances (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  hazard_rating text not null check (hazard_rating in ('low', 'moderate', 'high')),
  common_components jsonb not null default '[]'::jsonb
);

comment on table public.appliances is 'Reference catalog of appliances and harvestable components.';

create table public.projects (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.users (id) on delete cascade,
  title text not null,
  description text,
  difficulty_rating integer not null check (difficulty_rating between 1 and 5),
  verified_count integer not null default 0 check (verified_count >= 0),
  schema_url text
);

comment on table public.projects is 'Community-authored DIY projects.';

create table public.project_requirements (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id) on delete cascade,
  component_name text not null,
  required_qty integer not null default 1 check (required_qty > 0),
  is_optional boolean not null default false
);

comment on table public.project_requirements is 'Components needed to complete a project.';

create table public.build_logs (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id) on delete cascade,
  user_id uuid not null references public.users (id) on delete cascade,
  completed_at timestamptz not null default now(),
  rating_stars integer check (rating_stars between 1 and 5),
  difficulty_vote integer check (difficulty_vote between 1 and 5),
  notes text
);

comment on table public.build_logs is 'User-submitted records of completed project builds.';

-- ----------------------------------------------------------------------------
-- Indexes
-- ----------------------------------------------------------------------------

create index inventory_user_id_idx
  on public.inventory (user_id);

create index inventory_public_idx
  on public.inventory (created_at desc)
  where is_public = true;

create index projects_author_id_idx
  on public.projects (author_id);

create index project_requirements_project_id_idx
  on public.project_requirements (project_id);

create index build_logs_project_id_idx
  on public.build_logs (project_id);

create index build_logs_user_id_idx
  on public.build_logs (user_id);

-- ----------------------------------------------------------------------------
-- Row Level Security
-- ----------------------------------------------------------------------------

alter table public.users enable row level security;
alter table public.inventory enable row level security;
alter table public.appliances enable row level security;
alter table public.projects enable row level security;
alter table public.project_requirements enable row level security;
alter table public.build_logs enable row level security;

-- Users ---------------------------------------------------------------------
-- Profiles are public so handles and avatars can be shown alongside public
-- inventory and project authors. Only the owner can mutate their own profile.

create policy "Profiles are publicly readable"
  on public.users
  for select
  to anon, authenticated
  using (true);

create policy "Users can create their own profile"
  on public.users
  for insert
  to authenticated
  with check ((select auth.uid()) = id);

create policy "Users can update their own profile"
  on public.users
  for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- Inventory ------------------------------------------------------------------
-- Public rows are readable by everyone. Private rows are visible only to the
-- owner. All writes require authentication and ownership.

create policy "Anyone can read public inventory"
  on public.inventory
  for select
  to anon, authenticated
  using (is_public = true or (select auth.uid()) = user_id);

create policy "Users can insert their own inventory"
  on public.inventory
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can update their own inventory"
  on public.inventory
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users can delete their own inventory"
  on public.inventory
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- Appliances -----------------------------------------------------------------
-- Read-only reference data for clients. Writes are reserved for the service
-- role / trusted backend jobs.

create policy "Anyone can read appliances"
  on public.appliances
  for select
  to anon, authenticated
  using (true);

-- Projects -------------------------------------------------------------------
-- Projects are public. Authenticated users can manage projects they authored.

create policy "Anyone can read projects"
  on public.projects
  for select
  to anon, authenticated
  using (true);

create policy "Authenticated users can create projects"
  on public.projects
  for insert
  to authenticated
  with check ((select auth.uid()) = author_id);

create policy "Authors can update their projects"
  on public.projects
  for update
  to authenticated
  using ((select auth.uid()) = author_id)
  with check ((select auth.uid()) = author_id);

create policy "Authors can delete their projects"
  on public.projects
  for delete
  to authenticated
  using ((select auth.uid()) = author_id);

-- Project requirements -------------------------------------------------------
-- Requirements inherit visibility from their project. Only the project author
-- can create, update, or delete requirements.

create policy "Anyone can read project requirements"
  on public.project_requirements
  for select
  to anon, authenticated
  using (true);

create policy "Project authors can manage requirements"
  on public.project_requirements
  for all
  to authenticated
  using (
    exists (
      select 1
      from public.projects p
      where p.id = project_requirements.project_id
        and p.author_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1
      from public.projects p
      where p.id = project_requirements.project_id
        and p.author_id = (select auth.uid())
    )
  );

-- Build logs -----------------------------------------------------------------
-- Build logs are public community proof. Users can only write their own logs.

create policy "Anyone can read build logs"
  on public.build_logs
  for select
  to anon, authenticated
  using (true);

create policy "Users can create their own build logs"
  on public.build_logs
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can update their own build logs"
  on public.build_logs
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users can delete their own build logs"
  on public.build_logs
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- ----------------------------------------------------------------------------
-- API grants
-- RLS still applies to anon/authenticated. service_role bypasses RLS and is
-- used by trusted backend jobs.
-- ----------------------------------------------------------------------------

grant usage on schema public to anon, authenticated;

grant select on public.users to anon, authenticated;
grant insert, update, delete on public.users to authenticated;

grant select on public.inventory to anon, authenticated;
grant insert, update, delete on public.inventory to authenticated;

grant select on public.appliances to anon, authenticated;

grant select on public.projects to anon, authenticated;
grant insert, update, delete on public.projects to authenticated;

grant select on public.project_requirements to anon, authenticated;
grant insert, update, delete on public.project_requirements to authenticated;

grant select on public.build_logs to anon, authenticated;
grant insert, update, delete on public.build_logs to authenticated;

grant all on public.users,
  public.inventory,
  public.appliances,
  public.projects,
  public.project_requirements,
  public.build_logs
  to service_role;

-- ----------------------------------------------------------------------------
-- Seed data: common household appliances
-- Each component includes a harvestable flag and a hazard warning. All three
-- appliances contain high-voltage sections that must be discharged safely.
-- ----------------------------------------------------------------------------

insert into public.appliances (name, hazard_rating, common_components)
values
  (
    'Microwave',
    'high',
    jsonb_build_array(
      jsonb_build_object(
        'name', 'Magnetron',
        'qty', 1,
        'harvestable', true,
        'hazard', 'HIGH VOLTAGE - capacitor may retain a lethal charge'
      ),
      jsonb_build_object(
        'name', 'High-voltage transformer',
        'qty', 1,
        'harvestable', true,
        'hazard', 'HIGH VOLTAGE - discharge and isolate before handling'
      ),
      jsonb_build_object(
        'name', 'High-voltage capacitor',
        'qty', 1,
        'harvestable', true,
        'hazard', 'HIGH VOLTAGE - may retain charge after unplugging'
      ),
      jsonb_build_object(
        'name', 'High-voltage diode',
        'qty', 1,
        'harvestable', true,
        'hazard', 'HIGH VOLTAGE - part of the magnetron circuit'
      ),
      jsonb_build_object(
        'name', 'Turntable motor',
        'qty', 1,
        'harvestable', true,
        'hazard', 'Low voltage - safe after unplugging'
      ),
      jsonb_build_object(
        'name', 'Cooling fan',
        'qty', 1,
        'harvestable', true,
        'hazard', 'Low voltage - safe after unplugging'
      ),
      jsonb_build_object(
        'name', 'Door interlock switches',
        'qty', 3,
        'harvestable', true,
        'hazard', 'Low voltage - verify the appliance is unplugged'
      )
    )
  ),
  (
    'CRT TV',
    'high',
    jsonb_build_array(
      jsonb_build_object(
        'name', 'Flyback transformer',
        'qty', 1,
        'harvestable', true,
        'hazard', 'HIGH VOLTAGE - discharge the CRT before removal'
      ),
      jsonb_build_object(
        'name', 'CRT picture tube',
        'qty', 1,
        'harvestable', false,
        'hazard', 'IMPLOSION AND HIGH VOLTAGE - do not break or handle casually'
      ),
      jsonb_build_object(
        'name', 'Deflection yoke',
        'qty', 1,
        'harvestable', true,
        'hazard', 'HIGH VOLTAGE until the CRT is discharged'
      ),
      jsonb_build_object(
        'name', 'Anode cap and suction cup',
        'qty', 1,
        'harvestable', true,
        'hazard', 'HIGH VOLTAGE - use an insulated discharge tool'
      ),
      jsonb_build_object(
        'name', 'Degaussing coil',
        'qty', 1,
        'harvestable', true,
        'hazard', 'Low voltage after the CRT is discharged'
      ),
      jsonb_build_object(
        'name', 'Chassis capacitors',
        'qty', 20,
        'harvestable', true,
        'hazard', 'HIGH VOLTAGE - capacitors may retain charge'
      ),
      jsonb_build_object(
        'name', 'Speakers',
        'qty', 2,
        'harvestable', true,
        'hazard', 'Low voltage - safe after unplugging'
      )
    )
  ),
  (
    'PC Power Supply',
    'high',
    jsonb_build_array(
      jsonb_build_object(
        'name', 'Bulk electrolytic capacitors',
        'qty', 4,
        'harvestable', true,
        'hazard', 'HIGH VOLTAGE - may retain charge for a long time'
      ),
      jsonb_build_object(
        'name', 'Switching transformer',
        'qty', 1,
        'harvestable', true,
        'hazard', 'HIGH VOLTAGE - primary side of the supply'
      ),
      jsonb_build_object(
        'name', 'Bridge rectifier',
        'qty', 1,
        'harvestable', true,
        'hazard', 'HIGH VOLTAGE - primary side of the supply'
      ),
      jsonb_build_object(
        'name', 'MOSFETs',
        'qty', 4,
        'harvestable', true,
        'hazard', 'Low voltage after the bulk capacitors are discharged'
      ),
      jsonb_build_object(
        'name', 'Schottky rectifiers',
        'qty', 4,
        'harvestable', true,
        'hazard', 'Low voltage after the bulk capacitors are discharged'
      ),
      jsonb_build_object(
        'name', 'Aluminum heatsinks',
        'qty', 2,
        'harvestable', true,
        'hazard', 'Low voltage - safe after unplugging'
      ),
      jsonb_build_object(
        'name', '120mm cooling fan',
        'qty', 1,
        'harvestable', true,
        'hazard', 'Low voltage - safe after unplugging'
      ),
      jsonb_build_object(
        'name', 'X/Y safety capacitors',
        'qty', 5,
        'harvestable', true,
        'hazard', 'HIGH VOLTAGE - may retain charge'
      ),
      jsonb_build_object(
        'name', 'Output cables and connectors',
        'qty', 1,
        'harvestable', true,
        'hazard', 'Low voltage - safe after unplugging'
      )
    )
  )
on conflict (name) do update
set hazard_rating = excluded.hazard_rating,
    common_components = excluded.common_components;
