"use client";

import { Eye, EyeOff, LogIn } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/card";
import { TextField } from "@/components/ui/field";
import { login, type LoginState } from "../actions";

export function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(login, {});
  const [show, setShow] = useState(false);
  const reason = useSearchParams().get("reason");

  return (
    <form
      action={action}
      className="frost-panel space-y-4 rounded-sheet border border-border p-5 shadow-sm sm:p-6"
      noValidate
    >
      {reason === "signedout" && !state.error && <Notice tone="success">Logged out.</Notice>}
      {reason === "signin" && !state.error && <Notice>Please sign in to continue.</Notice>}
      {reason === "owner-exists" && !state.error && <Notice>The owner account is already set up. Sign in below.</Notice>}
      {state.error && <Notice tone="error">{state.error}</Notice>}

      <TextField
        label="Email"
        name="email"
        type="email"
        autoComplete="username"
        inputMode="email"
        autoCapitalize="none"
        required
        defaultValue={state.email}
        key={state.email ?? "email"}
      />
      <div className="relative">
        <TextField
          label="Password"
          name="password"
          type={show ? "text" : "password"}
          autoComplete="current-password"
          required
          className="[&_input]:pr-12"
        />
        <button
          type="button"
          onClick={() => setShow((s) => !s)}
          aria-label={show ? "Hide password" : "Show password"}
          className="absolute right-1.5 bottom-1 flex size-10 items-center justify-center rounded-pill text-text-muted hover:bg-surface-alt hover:text-text"
        >
          {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
        </button>
      </div>

      <Button type="submit" size="lg" block loading={pending} loadingText="Signing in…">
        <LogIn /> Sign in
      </Button>
    </form>
  );
}
