export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      users: {
        Row: {
          id: string;
          handle: string;
          avatar_url: string | null;
          bio_trade_link: string | null;
          created_at: string;
        };
        Insert: {
          id: string;
          handle: string;
          avatar_url?: string | null;
          bio_trade_link?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          handle?: string;
          avatar_url?: string | null;
          bio_trade_link?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      inventory: {
        Row: {
          id: string;
          user_id: string;
          component_name: string;
          category: string;
          qty: number;
          is_public: boolean;
          specs: Json;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          component_name: string;
          category: string;
          qty?: number;
          is_public?: boolean;
          specs?: Json;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          component_name?: string;
          category?: string;
          qty?: number;
          is_public?: boolean;
          specs?: Json;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "inventory_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
        ];
      };
      appliances: {
        Row: {
          id: string;
          name: string;
          hazard_rating: string;
          common_components: Json;
        };
        Insert: {
          id?: string;
          name: string;
          hazard_rating: string;
          common_components?: Json;
        };
        Update: {
          id?: string;
          name?: string;
          hazard_rating?: string;
          common_components?: Json;
        };
        Relationships: [];
      };
      projects: {
        Row: {
          id: string;
          author_id: string;
          title: string;
          description: string | null;
          difficulty_rating: number;
          verified_count: number;
          schema_url: string | null;
        };
        Insert: {
          id?: string;
          author_id: string;
          title: string;
          description?: string | null;
          difficulty_rating: number;
          verified_count?: number;
          schema_url?: string | null;
        };
        Update: {
          id?: string;
          author_id?: string;
          title?: string;
          description?: string | null;
          difficulty_rating?: number;
          verified_count?: number;
          schema_url?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "projects_author_id_fkey";
            columns: ["author_id"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
        ];
      };
      project_requirements: {
        Row: {
          id: string;
          project_id: string;
          component_name: string;
          required_qty: number;
          is_optional: boolean;
        };
        Insert: {
          id?: string;
          project_id: string;
          component_name: string;
          required_qty?: number;
          is_optional?: boolean;
        };
        Update: {
          id?: string;
          project_id?: string;
          component_name?: string;
          required_qty?: number;
          is_optional?: boolean;
        };
        Relationships: [
          {
            foreignKeyName: "project_requirements_project_id_fkey";
            columns: ["project_id"];
            isOneToOne: false;
            referencedRelation: "projects";
            referencedColumns: ["id"];
          },
        ];
      };
      build_logs: {
        Row: {
          id: string;
          project_id: string;
          user_id: string;
          completed_at: string;
          rating_stars: number | null;
          difficulty_vote: number | null;
          notes: string | null;
        };
        Insert: {
          id?: string;
          project_id: string;
          user_id: string;
          completed_at?: string;
          rating_stars?: number | null;
          difficulty_vote?: number | null;
          notes?: string | null;
        };
        Update: {
          id?: string;
          project_id?: string;
          user_id?: string;
          completed_at?: string;
          rating_stars?: number | null;
          difficulty_vote?: number | null;
          notes?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "build_logs_project_id_fkey";
            columns: ["project_id"];
            isOneToOne: false;
            referencedRelation: "projects";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "build_logs_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

export type Tables<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Row"];

export type TablesInsert<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Insert"];

export type TablesUpdate<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Update"];

export type User = Tables<"users">;
export type InventoryItem = Tables<"inventory">;
export type Appliance = Tables<"appliances">;
export type Project = Tables<"projects">;
export type ProjectRequirement = Tables<"project_requirements">;
export type BuildLog = Tables<"build_logs">;

export type NewUser = TablesInsert<"users">;
export type NewInventoryItem = TablesInsert<"inventory">;
export type NewAppliance = TablesInsert<"appliances">;
export type NewProject = TablesInsert<"projects">;
export type NewProjectRequirement = TablesInsert<"project_requirements">;
export type NewBuildLog = TablesInsert<"build_logs">;

/**
 * Shape of each entry in `appliances.common_components`.
 * The column itself is jsonb, so use this type when narrowing seed or API data.
 */
export type ApplianceComponent = {
  name: string;
  qty: number;
  harvestable: boolean;
  hazard: string;
};

export type ApplianceComponents = ApplianceComponent[];
