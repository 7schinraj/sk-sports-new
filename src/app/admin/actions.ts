"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

// Server Actions are POST-only and Next checks the Origin header, so these can't be
// triggered from another site.

export type LoginState = { error?: string; email?: string };

const loginSchema = z.object({
  email: z.email("Enter a valid email address."),
  password: z.string().min(1, "Enter your password."),
});

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const parsed = loginSchema.safeParse({
    email: String(formData.get("email") ?? "").trim(),
    password: String(formData.get("password") ?? ""),
  });
  const email = String(formData.get("email") ?? "").trim();
  if (!parsed.success) return { error: parsed.error.issues[0]?.message, email };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);

  if (error) {
    // Same message for wrong email or password, so accounts can't be probed.
    const tooMany = error.status === 429;
    return {
      error: tooMany ? "Too many attempts. Wait a few minutes and try again." : "Email or password is incorrect.",
      email,
    };
  }

  const { data: isOwner } = await supabase.rpc("is_owner");
  if (!isOwner) {
    await supabase.auth.signOut();
    return { error: "This account doesn't have admin access.", email };
  }

  redirect("/admin");
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/admin/login?reason=signedout");
}
