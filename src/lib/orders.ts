import "server-only";
import { ORDER_STATUSES } from "@/lib/constants";
import type { OrderStatus } from "@/lib/database.types";
import { createClient } from "@/lib/supabase/server";

// Admin order queries. They run as the signed-in owner, so RLS decides what comes back.

export const PAGE_SIZE = 20;

export type OrderListParams = {
  q?: string;
  status?: OrderStatus;
  page: number;
};

/** Parse URL search params safely (anything unexpected falls back to the default). */
export function parseListParams(sp: Record<string, string | string[] | undefined>): OrderListParams {
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
  const q = one(sp.q)?.trim().slice(0, 80) || undefined;
  const s = one(sp.status);
  const status = (ORDER_STATUSES as readonly string[]).includes(s ?? "") ? (s as OrderStatus) : undefined;
  const page = Math.max(1, Math.min(1000, Number.parseInt(one(sp.page) ?? "1", 10) || 1));
  return { q, status, page };
}

/** Strip characters that have meaning in PostgREST filters or LIKE patterns. */
function searchTerm(q: string) {
  return q.replace(/[%_\\,()*:."']/g, " ").replace(/\s+/g, " ").trim();
}

export async function listOrders({ q, status, page }: OrderListParams) {
  const supabase = await createClient();
  let query = supabase
    .from("order_summaries")
    .select("id, order_number, team_name, contact_name, mobile, status, created_at, member_count", { count: "exact" })
    .order("created_at", { ascending: false });

  if (status) query = query.eq("status", status);

  if (q) {
    // "SK-2612-0042", "2612-0042" or "42" → order number; anything else → team name.
    const compact = q.toUpperCase().replace(/\s+/g, "");
    if (/^(SK-?)?[\d-]+$/.test(compact)) {
      const digits = compact.replace(/^SK-?/, "");
      query = query.ilike("order_number", `%${digits}%`);
    } else {
      const term = searchTerm(q);
      if (term) query = query.ilike("team_name", `%${term}%`);
    }
  }

  const from = (page - 1) * PAGE_SIZE;
  const { data, count, error } = await query.range(from, from + PAGE_SIZE - 1);
  return { orders: data ?? [], total: count ?? 0, error };
}

export async function recentOrders(limit = 5) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("order_summaries")
    .select("id, order_number, team_name, contact_name, mobile, status, created_at, member_count")
    .order("created_at", { ascending: false })
    .limit(limit);
  return data ?? [];
}

export async function getOrderWithMembers(id: string) {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const supabase = await createClient();
  const [{ data: order }, { data: members }] = await Promise.all([
    supabase.from("orders").select("*").eq("id", id).maybeSingle(),
    supabase.from("order_players").select("*").eq("order_id", id).order("position", { ascending: true }),
  ]);
  if (!order) return null;
  return { order, members: members ?? [] };
}
