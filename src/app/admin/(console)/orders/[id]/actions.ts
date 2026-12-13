"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireOwner } from "@/lib/auth";
import { LIMITS, ORDER_STATUSES } from "@/lib/constants";
import { assetExists, deleteAsset } from "@/lib/storage/server";
import { storageIdPattern } from "@/lib/storage/shared";
import { createClient } from "@/lib/supabase/server";
import { memberSchema, teamSchema } from "@/lib/validation/order";

// Owner edits after the customer has submitted (customer asks for a change → owner fixes it).
// Every action re-checks the owner on the server, and RLS checks again in the database.

export type ActionResult = { ok: true } | { ok: false; error: string; fields?: Record<string, string> };

const uuid = z.uuid();
const editTeamSchema = teamSchema.omit({ design_front: true, design_back: true });

function firstIssues(error: z.ZodError) {
  const fields: Record<string, string> = {};
  for (const i of error.issues) fields[i.path.join(".")] ??= i.message;
  return fields;
}

function done(orderId: string): ActionResult {
  revalidatePath(`/admin/orders/${orderId}`);
  revalidatePath("/admin/orders");
  revalidatePath("/admin");
  return { ok: true };
}

const failed = (error = "Couldn't save. Please try again."): ActionResult => ({ ok: false, error });

export async function updateTeam(orderId: string, input: unknown): Promise<ActionResult> {
  await requireOwner();
  if (!uuid.safeParse(orderId).success) return failed("Order not found.");
  const parsed = editTeamSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Please check the highlighted fields.", fields: firstIssues(parsed.error) };

  const supabase = await createClient();
  const { error, count } = await supabase
    .from("orders")
    .update({ ...parsed.data, description: parsed.data.description ?? null }, { count: "exact" })
    .eq("id", orderId);
  if (error || !count) return failed();
  return done(orderId);
}

export async function updateStatus(orderId: string, status: unknown): Promise<ActionResult> {
  await requireOwner();
  const s = z.enum(ORDER_STATUSES).safeParse(status);
  if (!uuid.safeParse(orderId).success || !s.success) return failed("Unknown status.");
  const supabase = await createClient();
  const { error, count } = await supabase.from("orders").update({ status: s.data }, { count: "exact" }).eq("id", orderId);
  if (error || !count) return failed();
  return done(orderId);
}

/** Add (memberId = null) or edit a member. */
export async function saveMember(orderId: string, memberId: string | null, input: unknown): Promise<ActionResult> {
  await requireOwner();
  if (!uuid.safeParse(orderId).success || (memberId && !uuid.safeParse(memberId).success)) return failed("Member not found.");
  const parsed = memberSchema.strict().safeParse(input);
  if (!parsed.success) return { ok: false, error: "Please check the highlighted fields.", fields: firstIssues(parsed.error) };
  const values = { ...parsed.data, description: parsed.data.description ?? null };

  const supabase = await createClient();
  if (memberId) {
    const { error, count } = await supabase
      .from("order_players")
      .update(values, { count: "exact" })
      .eq("id", memberId)
      .eq("order_id", orderId);
    if (error || !count) return failed();
  } else {
    const { data: last } = await supabase
      .from("order_players")
      .select("position")
      .eq("order_id", orderId)
      .order("position", { ascending: false })
      .limit(1)
      .maybeSingle();
    const { error } = await supabase.from("order_players").insert({ ...values, order_id: orderId, position: (last?.position ?? -1) + 1 });
    if (error) return failed(error.message.includes("member_limit") ? `An order can have up to ${LIMITS.maxMembers} members.` : undefined);
  }
  return done(orderId);
}

export async function deleteMember(orderId: string, memberId: string): Promise<ActionResult> {
  await requireOwner();
  if (!uuid.safeParse(orderId).success || !uuid.safeParse(memberId).success) return failed("Member not found.");
  const supabase = await createClient();
  const { count: total } = await supabase.from("order_players").select("id", { count: "exact", head: true }).eq("order_id", orderId);
  if ((total ?? 0) <= 1) return failed("An order needs at least one member. Delete the whole order instead.");
  const { error, count } = await supabase.from("order_players").delete({ count: "exact" }).eq("id", memberId).eq("order_id", orderId);
  if (error || !count) return failed("Couldn't delete. Please try again.");
  return done(orderId);
}

const sideSchema = z.enum(["design_front", "design_back"]);

/** Set (after an admin upload) or clear a design photo. The old file is removed from storage. */
export async function setDesign(orderId: string, side: unknown, publicId: string | null): Promise<ActionResult> {
  await requireOwner();
  const s = sideSchema.safeParse(side);
  if (!uuid.safeParse(orderId).success || !s.success) return failed();
  if (publicId !== null) {
    if (!storageIdPattern("design").test(publicId) || !(await assetExists("design", publicId).catch(() => false))) {
      return failed("The photo didn't finish uploading. Please try again.");
    }
  }
  const supabase = await createClient();
  const { data: before } = await supabase.from("orders").select("design_front, design_back").eq("id", orderId).maybeSingle();
  if (!before) return failed("Order not found.");
  const patch = s.data === "design_front" ? { design_front: publicId } : { design_back: publicId };
  const { error } = await supabase.from("orders").update(patch).eq("id", orderId);
  if (error) return failed();
  const old = before[s.data];
  if (old && old !== publicId) await deleteAsset("design", old).catch(() => false);
  return done(orderId);
}

export async function deleteOrder(orderId: string): Promise<ActionResult> {
  await requireOwner();
  if (!uuid.safeParse(orderId).success) return failed("Order not found.");
  const supabase = await createClient();
  const { data: order } = await supabase.from("orders").select("design_front, design_back").eq("id", orderId).maybeSingle();
  const { error, count } = await supabase.from("orders").delete({ count: "exact" }).eq("id", orderId);
  if (error || !count) return failed("Couldn't delete the order. Please try again.");
  for (const id of [order?.design_front, order?.design_back]) if (id) await deleteAsset("design", id).catch(() => false);
  revalidatePath("/admin/orders");
  revalidatePath("/admin");
  redirect("/admin/orders?deleted=1");
}
