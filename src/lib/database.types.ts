// Types for the public schema — keep in step with supabase/migrations/*.sql.
// Shape follows `supabase gen types typescript`, so it plugs into createClient<Database>().

import type { Size, Sleeve } from "./constants";

export type OrderStatus = "pending" | "processing" | "completed" | "cancelled";

export type OrderRow = {
  id: string;
  order_number: string;
  team_name: string;
  contact_name: string;
  mobile: string;
  description: string | null;
  /** Cloudinary public_id of the front / back design photo. */
  design_front: string | null;
  design_back: string | null;
  status: OrderStatus;
  idempotency_key: string;
  submitter_ip_hash: string | null;
  created_at: string;
  updated_at: string;
};

export type OrderPlayerRow = {
  id: string;
  order_id: string;
  name: string;
  jersey_number: string;
  size: Size;
  sleeve: Sleeve;
  description: string | null;
  position: number;
  created_at: string;
  updated_at: string;
};

export type ProfileRow = {
  id: string;
  role: "owner";
  created_at: string;
};

export type OrderSummaryRow = Pick<
  OrderRow,
  "id" | "order_number" | "team_name" | "contact_name" | "mobile" | "status" | "created_at" | "updated_at"
> & { member_count: number };

export type DashboardStats = {
  total_orders: number;
  total_members: number;
  pending_orders: number;
  processing_orders: number;
  completed_orders: number;
  cancelled_orders: number;
};

export type SubmitOrderPayload = {
  idempotency_key: string;
  team_name: string;
  contact_name: string;
  mobile: string;
  description?: string | null;
  members: {
    name: string;
    jersey_number: string;
    size: Size;
    sleeve: Sleeve;
    description?: string | null;
  }[];
};

export type Database = {
  public: {
    Tables: {
      orders: {
        Row: OrderRow;
        Insert: never; // orders are created only by submit_order()
        Update: Partial<Pick<OrderRow, "team_name" | "contact_name" | "mobile" | "description" | "design_front" | "design_back" | "status">>;
        Relationships: [];
      };
      order_players: {
        Row: OrderPlayerRow;
        Insert: Omit<OrderPlayerRow, "id" | "created_at" | "updated_at" | "description"> & {
          id?: string;
          description?: string | null;
        };
        Update: Partial<Pick<OrderPlayerRow, "name" | "jersey_number" | "size" | "sleeve" | "description" | "position">>;
        Relationships: [
          {
            foreignKeyName: "order_players_order_id_fkey";
            columns: ["order_id"];
            isOneToOne: false;
            referencedRelation: "orders";
            referencedColumns: ["id"];
          },
        ];
      };
      profiles: {
        Row: ProfileRow;
        Insert: { id: string; role: "owner" }; // server-side setup only (secret key)
        Update: never;
        Relationships: [];
      };
    };
    Views: {
      order_summaries: { Row: OrderSummaryRow; Relationships: [] };
    };
    Functions: {
      is_owner: { Args: Record<string, never>; Returns: boolean };
      dashboard_stats: { Args: Record<string, never>; Returns: DashboardStats };
      submit_order: {
        Args: { payload: SubmitOrderPayload; ip_hash?: string | null };
        Returns: { order_id: string; order_number: string; created: boolean }[];
      };
    };
    Enums: {
      order_status: OrderStatus;
      jersey_size: Size;
      sleeve_type: Sleeve;
    };
    CompositeTypes: Record<string, never>;
  };
};
