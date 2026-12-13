import "server-only";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";

export type Owner = { id: string; email: string };

/**
 * Data Access Layer check for every admin page and admin API handler.
 * Validates the session with Supabase Auth and confirms the owner role in the database.
 * Deduplicated per request with React cache().
 */
export const getOwner = cache(async (): Promise<Owner | null> => {
  // The session check reads the clock (token expiry): keep it out of the prerendered shell.
  await io();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: isOwner, error } = await supabase.rpc("is_owner");
  if (error || !isOwner) return null;

  return { id: user.id, email: user.email ?? "" };
});

/** For pages: redirect to the login screen unless the visitor is the owner. */
export async function requireOwner(): Promise<Owner> {
  const owner = await getOwner();
  if (!owner) redirect("/admin/login?reason=signin");
  return owner;
}
