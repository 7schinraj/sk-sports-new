import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Logo } from "@/components/brand/logo";
import { ownerExists } from "@/lib/owner-setup";
import { SetupForm } from "./setup-form";

export const metadata: Metadata = { title: "Create owner account", robots: { index: false, follow: false } };

async function SetupGate() {
  // Locked for good once the owner exists.
  if (await ownerExists()) redirect("/admin/login?reason=owner-exists");
  return <SetupForm />;
}

export default function SetupPage() {
  return (
    <div className="flex min-h-screen flex-col bg-admin-canvas">
      <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center px-4 py-10">
        <div className="mb-6 flex flex-col items-center gap-3 text-center">
          <Logo size={44} wordmark={false} />
          <div>
            <h1 className="text-page-title font-bold tracking-tight">Create owner account</h1>
            <p className="mt-1 text-footnote text-text-muted">
              One time only. This email and password will sign in to the SK SPORTS admin.
            </p>
          </div>
        </div>
        <Suspense fallback={<div className="h-80 animate-pulse rounded-sheet bg-surface-alt" />}>
          <SetupGate />
        </Suspense>
      </main>
    </div>
  );
}
