import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import { requireOwner } from "@/lib/auth";
import { AdminShell } from "./admin-shell";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s · SK SPORTS admin" },
  robots: { index: false, follow: false },
};

// The session is read at request time, so the owner check streams in behind a Suspense
// boundary (required with Cache Components). Nothing below renders for non-owners.
async function OwnerGate({ children }: { children: ReactNode }) {
  const owner = await requireOwner();
  return <AdminShell email={owner.email}>{children}</AdminShell>;
}

function ShellSkeleton() {
  return (
    <div className="min-h-screen bg-admin-canvas lg:flex" aria-busy>
      <div className="hidden w-[var(--sidebar-w)] border-r border-border bg-white/80 lg:block" />
      <div className="flex-1">
        <div className="h-[var(--admin-header-h)] border-b border-border bg-white/75" />
        <div className="mx-auto max-w-admin space-y-6 p-4 sm:p-8">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
            {Array.from({ length: 5 }, (_, i) => (
              <div key={i} className="h-24 animate-pulse rounded-card bg-surface-alt" />
            ))}
          </div>
          <div className="h-64 animate-pulse rounded-card bg-surface-alt" />
        </div>
      </div>
    </div>
  );
}

export default function ConsoleLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<ShellSkeleton />}>
      <OwnerGate>{children}</OwnerGate>
    </Suspense>
  );
}
