import { supabase } from "../lib/supabase";
import type { Json } from "../types";

/* -------------------------------------------------------------------------- */
/* Types                                                                      */
/* -------------------------------------------------------------------------- */

export type TradePlatform = "facebook" | "discord" | "ebay" | "web";

export type TradeLink = {
  platform: TradePlatform;
  label: string;
  url: string;
};

export type PublicMaker = {
  id: string;
  handle: string;
  avatarUrl: string | null;
  bioTradeLink: string | null;
};

export type PublicPartListing = {
  id: string;
  componentName: string;
  category: string;
  quantity: number;
  specs: Json;
  maker: PublicMaker;
};

export type CommunityBuild = {
  id: string;
  projectId: string;
  projectTitle: string;
  authorHandle: string;
  authorAvatarUrl: string | null;
  completedAt: string;
  ratingStars: number;
  difficultyVote: number;
  verifiedCount: number;
  notes: string;
  schematicUrl: string | null;
  photoUrls: string[];
  isLocal?: boolean;
};

export type CommunityProjectOption = {
  id: string;
  title: string;
};

export type NewCommunityBuildInput = {
  project: CommunityProjectOption;
  ratingStars: number;
  difficultyVote: number;
  notes: string;
  photoUrls: string[];
};

/* -------------------------------------------------------------------------- */
/* Demo network data                                                          */
/* -------------------------------------------------------------------------- */

export const COMMUNITY_PROJECT_OPTIONS: CommunityProjectOption[] = [
  { id: "project-crt-monitor", title: "CRT Monitor Transformer Repair" },
  { id: "project-esp32-camera", title: "ESP32 Camera Module" },
  { id: "project-smart-irrigation", title: "Smart Garden Irrigation" },
];

const DEMO_MAKERS: Record<string, PublicMaker> = {
  solderfox: {
    id: "maker-solderfox",
    handle: "solderfox",
    avatarUrl: "https://i.pravatar.cc/128?img=12",
    bioTradeLink: "https://facebook.com/marketplace/solderfox.parts",
  },
  resistor_riot: {
    id: "maker-resistor-riot",
    handle: "resistor_riot",
    avatarUrl: "https://i.pravatar.cc/128?img=32",
    bioTradeLink: "discord: resistor_riot",
  },
  e_waste_eddie: {
    id: "maker-e-waste-eddie",
    handle: "e_waste_eddie",
    avatarUrl: "https://i.pravatar.cc/128?img=5",
    bioTradeLink: "ebay: e_waste_eddie",
  },
  junkqueen: {
    id: "maker-junkqueen",
    handle: "junkqueen",
    avatarUrl: "https://i.pravatar.cc/128?img=47",
    bioTradeLink: "https://www.facebook.com/marketplace/junkqueen",
  },
  capacitor_carl: {
    id: "maker-capacitor-carl",
    handle: "capacitor_carl",
    avatarUrl: "https://i.pravatar.cc/128?img=68",
    bioTradeLink: "discord.gg/scavenge-circuit",
  },
};

const DEMO_LISTINGS: PublicPartListing[] = [
  {
    id: "listing-flyback",
    componentName: "Flyback Transformer BSC25-1059",
    category: "Power",
    quantity: 2,
    specs: {
      part_number: "BSC25-1059",
      source: "Samsung CRT",
      condition: "Pulled, continuity tested",
    },
    maker: DEMO_MAKERS.solderfox,
  },
  {
    id: "listing-crt",
    componentName: '14" CRT Picture Tube',
    category: "Other",
    quantity: 1,
    specs: {
      notes: "Discharged and stored upright. Local pickup only.",
    },
    maker: DEMO_MAKERS.junkqueen,
  },
  {
    id: "listing-anode-cap",
    componentName: "Anode Cap + Suction Cup",
    category: "Other",
    quantity: 6,
    specs: {
      source: "CRT TV teardown",
      condition: "Insulated lead included",
    },
    maker: DEMO_MAKERS.resistor_riot,
  },
  {
    id: "listing-oscilloscope",
    componentName: "Oscilloscope Probe Set",
    category: "Other",
    quantity: 2,
    specs: {
      bandwidth: "100 MHz",
      condition: "Tested on a bench scope",
    },
    maker: DEMO_MAKERS.capacitor_carl,
  },
  {
    id: "listing-esp32",
    componentName: "ESP32-WROOM-32 DevKit",
    category: "Modules",
    quantity: 8,
    specs: {
      part_number: "ESP32-WROOM-32",
      voltage: "3.3V",
      condition: "Flashed with MicroPython",
    },
    maker: DEMO_MAKERS.e_waste_eddie,
  },
  {
    id: "listing-camera",
    componentName: "OV2640 Camera Module",
    category: "Modules",
    quantity: 3,
    specs: {
      part_number: "OV2640",
      interface: "DVP / I2C",
      condition: "New old stock",
    },
    maker: DEMO_MAKERS.solderfox,
  },
  {
    id: "listing-lens",
    componentName: "M12 Camera Lens",
    category: "Other",
    quantity: 10,
    specs: {
      focal_length: "3.6mm",
      mount: "M12",
    },
    maker: DEMO_MAKERS.junkqueen,
  },
  {
    id: "listing-pump",
    componentName: "12V Submersible Water Pump",
    category: "Power",
    quantity: 2,
    specs: {
      voltage: "12V DC",
      flow: "1.2 L/min",
      condition: "Pulled from a coffee maker",
    },
    maker: DEMO_MAKERS.e_waste_eddie,
  },
  {
    id: "listing-soil-sensor",
    componentName: "Soil Moisture Sensor",
    category: "Modules",
    quantity: 14,
    specs: {
      output: "Analog + digital",
      condition: "New",
    },
    maker: DEMO_MAKERS.resistor_riot,
  },
  {
    id: "listing-solar",
    componentName: "5V Solar Panel",
    category: "Power",
    quantity: 1,
    specs: {
      voltage: "5V",
      power: "1.2W",
      condition: "Lightly used",
    },
    maker: DEMO_MAKERS.junkqueen,
  },
  {
    id: "listing-lm7805",
    componentName: "LM7805 Regulator",
    category: "ICs",
    quantity: 7,
    specs: {
      package: "TO-220",
      output: "5V",
      condition: "Bench tested",
    },
    maker: DEMO_MAKERS.e_waste_eddie,
  },
  {
    id: "listing-mosfet",
    componentName: "IRFZ44N MOSFET",
    category: "Discrete",
    quantity: 20,
    specs: {
      package: "TO-220",
      vds: "55V",
      condition: "Pulled from ATX supplies",
    },
    maker: DEMO_MAKERS.resistor_riot,
  },
];

const DEMO_BUILDS: CommunityBuild[] = [
  {
    id: "build-crt",
    projectId: "project-crt-monitor",
    projectTitle: "CRT Monitor Transformer Repair",
    authorHandle: "solderfox",
    authorAvatarUrl: "https://i.pravatar.cc/128?img=12",
    completedAt: "2026-11-05T18:20:00.000Z",
    ratingStars: 5,
    difficultyVote: 4,
    verifiedCount: 287,
    notes:
      "Rewound the flyback secondary with 0.4mm enamel wire and replaced two swollen filter caps. Discharged the tube twice before touching anything. Rock solid after a 30 minute burn-in.",
    schematicUrl:
      "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=640&q=70",
    photoUrls: [],
  },
  {
    id: "build-esp32",
    projectId: "project-esp32-camera",
    projectTitle: "ESP32 Camera Module",
    authorHandle: "e_waste_eddie",
    authorAvatarUrl: "https://i.pravatar.cc/128?img=5",
    completedAt: "2026-11-03T09:45:00.000Z",
    ratingStars: 4,
    difficultyVote: 3,
    verifiedCount: 142,
    notes:
      "The OV2640 ribbon is fussy about orientation. Once it seated properly the stream came up first try. Added a 100uF cap across 3V3 to stop brownouts during Wi-Fi association.",
    schematicUrl:
      "https://images.unsplash.com/photo-1553406830-ef2513450d76?auto=format&fit=crop&w=640&q=70",
    photoUrls: [],
  },
  {
    id: "build-irrigation",
    projectId: "project-smart-irrigation",
    projectTitle: "Smart Garden Irrigation",
    authorHandle: "junkqueen",
    authorAvatarUrl: "https://i.pravatar.cc/128?img=47",
    completedAt: "2026-10-29T16:10:00.000Z",
    ratingStars: 4,
    difficultyVote: 2,
    verifiedCount: 98,
    notes:
      "Built two of these for raised beds. Calibrated the soil sensors in dry air and again in a cup of water, then averaged the readings. The pump relay needs a flyback diode or it resets the ESP32.",
    schematicUrl:
      "https://images.unsplash.com/photo-1581092160562-40aa08e78837?auto=format&fit=crop&w=640&q=70",
    photoUrls: [],
  },
];

/* -------------------------------------------------------------------------- */
/* Trade link parsing                                                         */
/* -------------------------------------------------------------------------- */

const PLATFORM_LABEL: Record<TradePlatform, string> = {
  facebook: "Facebook Marketplace",
  discord: "Discord",
  ebay: "eBay",
  web: "External link",
};

function platformFromUrl(url: string): TradePlatform {
  const lower = url.toLowerCase();
  if (
    lower.includes("facebook.com") ||
    lower.includes("fb.com") ||
    lower.includes("fb.me")
  ) {
    return "facebook";
  }
  if (lower.includes("discord.")) return "discord";
  if (lower.includes("ebay.")) return "ebay";
  return "web";
}

function ensureHttp(value: string): string {
  if (/^https?:\/\//i.test(value)) return value;
  return `https://${value.replace(/^\/+/, "")}`;
}

/**
 * Turns the free-form `users.bio_trade_link` value into typed, openable links.
 * Supports full URLs, `discord: handle`, `ebay: handle`, `facebook: handle`,
 * and comma/newline/pipe separated link lists.
 */
export function parseTradeLinks(raw: string | null | undefined): TradeLink[] {
  if (!raw) return [];

  const tokens = raw
    .split(/[\n,;|]+/)
    .map((token) => token.trim())
    .filter(Boolean);

  const seen = new Set<string>();
  const links: TradeLink[] = [];

  function push(platform: TradePlatform, url: string, label?: string) {
    const key = url.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    links.push({ platform, url, label: label ?? PLATFORM_LABEL[platform] });
  }

  for (const token of tokens) {
    const prefixed = token.match(
      /^(discord|ebay|facebook|fb)\s*[:@-]\s*(.+)$/i,
    );

    if (prefixed) {
      const platformKey = prefixed[1].toLowerCase();
      const handle = prefixed[2].trim().replace(/^@+/, "");

      if (!handle) continue;

      if (platformKey === "ebay") {
        push(
          "ebay",
          `https://www.ebay.com/usr/${encodeURIComponent(handle)}`,
          `eBay · ${handle}`,
        );
      } else if (platformKey === "discord") {
        const discordUrl = /^\d{17,20}$/.test(handle)
          ? `https://discord.com/users/${handle}`
          : "https://discord.com/app";
        push("discord", discordUrl, `Discord · ${handle}`);
      } else {
        push(
          "facebook",
          `https://www.facebook.com/${encodeURIComponent(handle)}`,
          `Facebook · ${handle}`,
        );
      }
      continue;
    }

    const urlMatch =
      token.match(/https?:\/\/[^\s]+/i) ??
      token.match(/\b(?:www\.)?[a-z0-9-]+(?:\.[a-z0-9-]+)+\/[^\s]*/i);

    if (urlMatch) {
      const url = ensureHttp(urlMatch[0].replace(/[.,;:]+$/, ""));
      push(platformFromUrl(url), url);
      continue;
    }

    if (/^[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i.test(token)) {
      const url = ensureHttp(token);
      push(platformFromUrl(url), url);
      continue;
    }

    if (token.startsWith("@")) {
      const handle = token.slice(1).trim();
      if (handle) {
        push("discord", "https://discord.com/app", `Discord · @${handle}`);
      }
    }
  }

  return links;
}

/* -------------------------------------------------------------------------- */
/* Lookup helpers                                                             */
/* -------------------------------------------------------------------------- */

function flattenJson(value: Json): string {
  if (value === null) return "";
  if (
    typeof value === "string" ||
    typeof value === "number" ||
    typeof value === "boolean"
  ) {
    return String(value);
  }
  if (Array.isArray(value)) {
    return value.map(flattenJson).join(" ");
  }
  return Object.entries(value)
    .map(([key, nested]) => `${key} ${nested === undefined ? "" : flattenJson(nested)}`)
    .join(" ");
}

function listingHaystack(listing: PublicPartListing): string {
  return `${listing.componentName} ${listing.category} ${flattenJson(
    listing.specs,
  )}`.toLowerCase();
}

/**
 * Naive plural stemming so a project requirement like "Sensors" still finds a
 * listing named "Soil Moisture Sensor".
 */
function buildSearchTerm(query: string): string {
  const trimmed = query.trim();
  if (
    trimmed.length > 3 &&
    /s$/i.test(trimmed) &&
    !/ss$/i.test(trimmed)
  ) {
    return trimmed.slice(0, -1);
  }
  return trimmed;
}

function sanitizeSearchTerm(term: string): string {
  return term.replace(/[%_,()]/g, " ").replace(/\s+/g, " ").trim();
}

type InventoryRowWithMaker = {
  id: string;
  component_name: string;
  category: string;
  qty: number;
  specs: Json;
  users:
    | {
        id: string;
        handle: string;
        avatar_url: string | null;
        bio_trade_link: string | null;
      }
    | null;
};

function mapInventoryRow(row: InventoryRowWithMaker): PublicPartListing | null {
  if (!row.users) return null;

  return {
    id: row.id,
    componentName: row.component_name,
    category: row.category,
    quantity: row.qty,
    specs: row.specs,
    maker: {
      id: row.users.id,
      handle: row.users.handle,
      avatarUrl: row.users.avatar_url,
      bioTradeLink: row.users.bio_trade_link,
    },
  };
}

/**
 * Searches every public inventory row (`is_public = true`) for a component
 * name or part number. Falls back to the bundled demo network when Supabase
 * credentials are not configured.
 */
export async function searchPublicInventory(
  partName: string,
  limit = 25,
): Promise<PublicPartListing[]> {
  const searchTerm = buildSearchTerm(partName);
  if (!searchTerm) return [];

  if (!supabase) {
    const normalized = searchTerm.toLowerCase();
    return DEMO_LISTINGS.filter((listing) =>
      listingHaystack(listing).includes(normalized),
    ).slice(0, limit);
  }

  const safe = sanitizeSearchTerm(searchTerm);
  if (!safe) return [];

  const { data, error } = await supabase
    .from("inventory")
    .select(
      "id, component_name, category, qty, specs, user_id, users!inventory_user_id_fkey(id, handle, avatar_url, bio_trade_link)",
    )
    .eq("is_public", true)
    .ilike("component_name", `%${safe}%`)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) {
    throw new Error(`Public inventory lookup failed: ${error.message}`);
  }

  const rows = (data ?? []) as unknown as InventoryRowWithMaker[];
  return rows
    .map(mapInventoryRow)
    .filter((listing): listing is PublicPartListing => listing !== null);
}

type BuildLogRowWithRelations = {
  id: string;
  completed_at: string;
  rating_stars: number | null;
  difficulty_vote: number | null;
  notes: string | null;
  projects:
    | {
        id: string;
        title: string;
        verified_count: number;
        schema_url: string | null;
      }
    | null;
  users:
    | {
        handle: string;
        avatar_url: string | null;
      }
    | null;
};

function mapBuildLogRow(row: BuildLogRowWithRelations): CommunityBuild | null {
  if (!row.projects || !row.users) return null;

  return {
    id: row.id,
    projectId: row.projects.id,
    projectTitle: row.projects.title,
    authorHandle: row.users.handle,
    authorAvatarUrl: row.users.avatar_url,
    completedAt: row.completed_at,
    ratingStars: row.rating_stars ?? 0,
    difficultyVote: row.difficulty_vote ?? 0,
    verifiedCount: row.projects.verified_count,
    notes: row.notes?.trim() ?? "",
    schematicUrl: row.projects.schema_url,
    photoUrls: [],
  };
}

/**
 * Loads recent community build logs joined with their project and author.
 * Falls back to the bundled demo feed when Supabase is not configured.
 */
export async function fetchCommunityBuilds(
  limit = 30,
): Promise<CommunityBuild[]> {
  if (!supabase) {
    return DEMO_BUILDS.slice(0, limit);
  }

  const { data, error } = await supabase
    .from("build_logs")
    .select(
      "id, completed_at, rating_stars, difficulty_vote, notes, projects!build_logs_project_id_fkey(id, title, verified_count, schema_url), users!build_logs_user_id_fkey(handle, avatar_url)",
    )
    .order("completed_at", { ascending: false })
    .limit(limit);

  if (error) {
    throw new Error(`Community build lookup failed: ${error.message}`);
  }

  const rows = (data ?? []) as unknown as BuildLogRowWithRelations[];
  return rows
    .map(mapBuildLogRow)
    .filter((build): build is CommunityBuild => build !== null);
}
