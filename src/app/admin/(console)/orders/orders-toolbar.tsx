"use client";

import { Search, X } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { Spinner } from "@/components/ui/spinner";
import type { OrderStatus } from "@/lib/database.types";
import { cn } from "@/lib/utils";

const FILTERS: { value: OrderStatus | "all"; label: string }[] = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "processing", label: "Processing" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
];

export function OrdersToolbar({ counts }: { counts: Record<OrderStatus | "all", number> }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [pending, startTransition] = useTransition();
  const [q, setQ] = useState(params.get("q") ?? "");
  const status = (params.get("status") ?? "all") as OrderStatus | "all";
  const first = useRef(true);

  // Keep the box in step when the URL changes from outside (e.g. "Clear filters").
  const urlQ = params.get("q") ?? "";
  const [prevUrlQ, setPrevUrlQ] = useState(urlQ);
  if (urlQ !== prevUrlQ) {
    setPrevUrlQ(urlQ);
    if (urlQ !== q.trim()) setQ(urlQ);
  }

  const navigate = (next: { q?: string; status?: string }) => {
    const sp = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(next)) {
      if (!v || v === "all") sp.delete(k);
      else sp.set(k, v);
    }
    sp.delete("page"); // new search → back to page 1
    const qs = sp.toString();
    startTransition(() => router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false }));
  };

  // Search as you type, 300ms after the last key.
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const t = setTimeout(() => navigate({ q: q.trim() }), 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only re-run when the text changes
  }, [q]);

  return (
    <div className="frost-panel space-y-3 rounded-card border border-border p-3 sm:p-4">
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          navigate({ q: q.trim() });
        }}
        className="relative"
      >
        <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-text-muted" aria-hidden />
        <input
          type="search"
          inputMode="search"
          enterKeyHint="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search team name or order number"
          aria-label="Search orders by team name or order number"
          className="h-12 w-full rounded-pill border border-border bg-surface pr-11 pl-10 text-input placeholder:text-text-subtle focus:border-primary-600 focus:ring-1 focus:ring-primary-600 focus:outline-none focus-visible:outline-none lg:h-11 lg:text-label [&::-webkit-search-cancel-button]:hidden"
        />
        <span className="absolute top-1/2 right-2 flex -translate-y-1/2 items-center">
          {pending ? (
            <span className="flex size-9 items-center justify-center">
              <Spinner />
            </span>
          ) : (
            q && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setQ("")}
                className="flex size-9 items-center justify-center rounded-pill text-text-muted hover:bg-surface-alt"
              >
                <X className="size-4" />
              </button>
            )
          )}
        </span>
      </form>

      <div className="no-scrollbar -mx-3 flex gap-2 overflow-x-auto px-3 sm:-mx-4 sm:px-4" role="group" aria-label="Filter by status">
        {FILTERS.map((f) => {
          const active = status === f.value;
          return (
            <button
              key={f.value}
              type="button"
              aria-pressed={active}
              onClick={() => navigate({ status: f.value })}
              className={cn(
                "inline-flex h-10 shrink-0 items-center gap-1.5 rounded-pill px-3.5 text-footnote font-medium whitespace-nowrap transition-all active:scale-95",
                active ? "bg-primary font-semibold text-on-primary shadow-sm" : "bg-surface-alt text-text-muted hover:text-text",
              )}
            >
              {f.label}
              <span
                className={cn(
                  "min-w-5 rounded-pill px-1.5 text-micro font-bold tabular-nums",
                  active ? "bg-white/25 text-white" : "bg-white text-text-muted",
                )}
              >
                {counts[f.value]}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
