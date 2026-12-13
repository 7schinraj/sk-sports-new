import type { Metadata } from "next";
import { Suspense } from "react";
import { Logo } from "@/components/brand/logo";
import { LoginForm } from "./login-form";
import { SetupLink } from "./setup-link";

export const metadata: Metadata = { title: "Owner sign in", robots: { index: false, follow: false } };

export default function LoginPage() {
  return (
    <div className="flex min-h-screen flex-col bg-admin-canvas">
      <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center px-4 py-10">
        <div className="mb-6 flex flex-col items-center gap-3 text-center">
          <Logo size={44} wordmark={false} />
          <div>
            <h1 className="text-page-title font-bold tracking-tight">SK SPORTS admin</h1>
            <p className="mt-1 text-footnote text-text-muted">Sign in to see and manage team orders.</p>
          </div>
        </div>
        <Suspense>
          <LoginForm />
        </Suspense>
        <Suspense>
          <SetupLink />
        </Suspense>
        <p className="mt-6 text-center text-caption text-text-muted">Only the SK SPORTS owner can sign in here.</p>
      </main>
    </div>
  );
}
