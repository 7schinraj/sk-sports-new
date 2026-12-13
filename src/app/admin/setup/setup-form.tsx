"use client";

import { Eye, EyeOff, UserPlus } from "lucide-react";
import Link from "next/link";
import { useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/card";
import { TextField } from "@/components/ui/field";
import { createOwner, type SetupState } from "./actions";

export function SetupForm() {
  const [state, action, pending] = useActionState<SetupState, FormData>(createOwner, {});
  const [show, setShow] = useState(false);
  const fe = state.fieldErrors ?? {};

  return (
    <form action={action} noValidate className="frost-panel space-y-4 rounded-sheet border border-border p-5 shadow-sm sm:p-6">
      {state.error && <Notice tone="error">{state.error}</Notice>}

      <TextField
        label="Email"
        name="email"
        type="email"
        inputMode="email"
        autoCapitalize="none"
        autoComplete="username"
        required
        defaultValue={state.email}
        key={state.email ?? "email"}
        error={fe.email}
      />
      <div className="relative">
        <TextField
          label="Password"
          name="password"
          type={show ? "text" : "password"}
          autoComplete="new-password"
          required
          hint="At least 8 characters. Longer is safer."
          error={fe.password}
          className="[&_input]:pr-12"
        />
        <button
          type="button"
          onClick={() => setShow((s) => !s)}
          aria-label={show ? "Hide password" : "Show password"}
          className="absolute top-[26px] right-1.5 flex size-10 items-center justify-center rounded-pill text-text-muted hover:bg-surface-alt hover:text-text"
        >
          {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
        </button>
      </div>
      <TextField
        label="Confirm password"
        name="confirm"
        type={show ? "text" : "password"}
        autoComplete="new-password"
        required
        error={fe.confirm}
      />

      <Button type="submit" size="lg" block loading={pending} loadingText="Creating account…">
        <UserPlus /> Create account
      </Button>

      <p className="text-center text-caption text-text-muted">
        Already have an account?{" "}
        <Link href="/admin/login" className="font-medium text-primary-700 hover:underline">
          Sign in
        </Link>
      </p>
    </form>
  );
}
