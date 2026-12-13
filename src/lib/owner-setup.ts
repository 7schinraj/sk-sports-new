import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";

/** True once the single owner account exists. After that, the setup screen is locked. */
export async function ownerExists(): Promise<boolean> {
  const { count, error } = await createAdminClient()
    .from("profiles")
    .select("id", { count: "exact", head: true })
    .eq("role", "owner");
  // If the check itself fails, behave as if an owner exists, so setup is never left open by accident.
  if (error) return true;
  return (count ?? 0) > 0;
}
