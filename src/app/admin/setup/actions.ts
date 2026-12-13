"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { ownerExists } from "@/lib/owner-setup";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export type SetupState = { error?: string; fieldErrors?: Record<string, string>; email?: string };

const setupSchema = z
  .object({
    email: z.email("Enter a valid email address."),
    password: z
      .string()
      .min(8, "Use at least 8 characters.")
      .max(72, "Use 72 characters or fewer."),
    confirm: z.string(),
  })
  .refine((v) => v.password === v.confirm, { path: ["confirm"], message: "Passwords don't match." });

/**
 * One-time owner account creation. Works only while no owner exists; the database's
 * single-owner index makes a second owner impossible even if two people race.
 */
export async function createOwner(_prev: SetupState, formData: FormData): Promise<SetupState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const parsed = setupSchema.safeParse({
    email,
    password: String(formData.get("password") ?? ""),
    confirm: String(formData.get("confirm") ?? ""),
  });
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const i of parsed.error.issues) fieldErrors[String(i.path[0])] ??= i.message;
    return { fieldErrors, email };
  }

  if (await ownerExists()) redirect("/admin/login?reason=owner-exists");

  const admin = createAdminClient();
  const { data, error } = await admin.auth.admin.createUser({
    email: parsed.data.email,
    password: parsed.data.password,
    email_confirm: true,
  });
  if (error || !data.user) {
    const taken = /already|registered|exists/i.test(error?.message ?? "");
    return {
      error: taken
        ? "An account with this email already exists. Sign in instead, or use another email."
        : /password/i.test(error?.message ?? "")
          ? "Choose a stronger password (mix letters, numbers and symbols)."
          : "Couldn't create the account. Please try again.",
      email,
    };
  }

  const { error: profileError } = await admin.from("profiles").insert({ id: data.user.id, role: "owner" });
  if (profileError) {
    // Someone else became the owner first — undo the account we just made.
    await admin.auth.admin.deleteUser(data.user.id);
    redirect("/admin/login?reason=owner-exists");
  }

  // Sign the new owner straight in.
  const supabase = await createClient();
  await supabase.auth.signInWithPassword({ email: parsed.data.email, password: parsed.data.password });
  redirect("/admin");
}
