import { ChevronLeft, ChevronRight, ClipboardList, SearchX } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { buttonVariants } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/card";
import { requireOwner } from "@/lib/auth";
import type { DashboardStats } from "@/lib/database.types";
import { PAGE_SIZE, listOrders, parseListParams, type OrderListParams } from "@/lib/orders";
import { createClient } from "@/lib/supabase/server";
import { cn } from "@/lib/utils";
import { OrderCards, OrdersTable } from "./order-list";
import { OrdersToolbar } from "./orders-toolbar";

export const metadata: Metadata = { title: "Orders" };

function pageHref(params: OrderListParams, page: number) {
  const sp = new URLSearchParams();
  if (params.q) sp.set("q", params.q);
  if (params.status) sp.set("status", params.status);
  if (page > 1) sp.set("page", String(page));
  const qs = sp.toString();
  return qs ? `/admin/orders?${qs}` : "/admin/orders";
}

async function Results({ params }: { params: OrderListParams }) {
  const { orders, total, error } = await listOrders(params);

  if (error) {
    return <p className="py-16 text-center text-body text-text-muted">Couldn&apos;t load orders. Refresh to try again.</p>;
  }

  if (orders.length === 0) {
    const filtered = !!(params.q || params.status);
    return (
      <div className="frost-panel rounded-card border border-border">
        {filtered ? (
          <EmptyState
            icon={<SearchX />}
            title="No matching orders"
            line={params.q ? `Nothing found for “${params.q}”.` : "No orders with this status."}
            action={
              <Link href="/admin/orders" className={buttonVariants({ size: "sm" })}>
                Clear filters
              </Link>
            }
          />
        ) : (
          <EmptyState icon={<ClipboardList />} title="No orders yet" line="Orders appear here as soon as a team submits the form." />
        )}
      </div>
    );
  }

  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const from = (params.page - 1) * PAGE_SIZE + 1;
  const to = Math.min(total, params.page * PAGE_SIZE);

  return (
    <>
      <p className="text-footnote text-text-muted" aria-live="polite">
        Showing <span className="font-semibold text-text tabular-nums">{from}–{to}</span> of{" "}
        <span className="font-semibold text-text tabular-nums">{total}</span> orders
      </p>
      <OrderCards orders={orders} />
      <OrdersTable orders={orders} />

      {pages > 1 && (
        <nav className="flex items-center justify-between gap-3" aria-label="Pages">
          <Link
            href={pageHref(params, params.page - 1)}
            aria-disabled={params.page <= 1}
            className={cn(buttonVariants({ variant: "secondary", size: "md" }), params.page <= 1 && "pointer-events-none opacity-50")}
          >
            <ChevronLeft /> Previous
          </Link>
          <span className="text-footnote text-text-muted tabular-nums">
            Page {params.page} of {pages}
          </span>
          <Link
            href={pageHref(params, params.page + 1)}
            aria-disabled={params.page >= pages}
            className={cn(buttonVariants({ variant: "secondary", size: "md" }), params.page >= pages && "pointer-events-none opacity-50")}
          >
            Next <ChevronRight />
          </Link>
        </nav>
      )}
    </>
  );
}

function ResultsSkeleton() {
  return (
    <div className="space-y-3" aria-busy>
      {Array.from({ length: 4 }, (_, i) => (
        <div key={i} className="h-32 animate-pulse rounded-sheet bg-surface-alt lg:h-14" />
      ))}
    </div>
  );
}

export default async function OrdersPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireOwner();
  const params = parseListParams(await searchParams);
  const supabase = await createClient();
  const { data } = await supabase.rpc("dashboard_stats");
  const s = data as DashboardStats | null;
  const counts = {
    all: s?.total_orders ?? 0,
    pending: s?.pending_orders ?? 0,
    processing: s?.processing_orders ?? 0,
    completed: s?.completed_orders ?? 0,
    cancelled: s?.cancelled_orders ?? 0,
  };

  return (
    <>
      <OrdersToolbar counts={counts} />
      <Suspense key={`${params.q}|${params.status}|${params.page}`} fallback={<ResultsSkeleton />}>
        <Results params={params} />
      </Suspense>
    </>
  );
}
