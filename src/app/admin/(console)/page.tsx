import { ArrowRight, CheckCircle2, ClipboardList, Clock, Loader, Users } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { buttonVariants } from "@/components/ui/button";
import { EmptyState, MetricCard } from "@/components/ui/card";
import { requireOwner } from "@/lib/auth";
import type { DashboardStats } from "@/lib/database.types";
import { recentOrders } from "@/lib/orders";
import { createClient } from "@/lib/supabase/server";
import { formatCount } from "@/lib/utils";
import { OrderCards, OrdersTable } from "./orders/order-list";

export const metadata: Metadata = { title: "Dashboard" };

async function Stats() {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("dashboard_stats");
  const s = (data ?? null) as DashboardStats | null;
  if (error || !s) {
    return <p className="py-8 text-center text-body text-text-muted">Couldn&apos;t load the numbers. Refresh to try again.</p>;
  }
  return (
    <section aria-label="Order statistics" className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-5">
      <MetricCard label="Total orders" value={formatCount(s.total_orders)} icon={<ClipboardList />} />
      <MetricCard label="Total members" value={formatCount(s.total_members)} icon={<Users />} />
      <Link href="/admin/orders?status=pending" className="rounded-card transition-transform active:scale-[0.98]">
        <MetricCard label="Pending" value={formatCount(s.pending_orders)} icon={<Clock />} sub="Waiting to start" className="h-full hover:border-primary-300" />
      </Link>
      <Link href="/admin/orders?status=processing" className="rounded-card transition-transform active:scale-[0.98]">
        <MetricCard label="Processing" value={formatCount(s.processing_orders)} icon={<Loader />} sub="In production" className="h-full hover:border-primary-300" />
      </Link>
      <Link
        href="/admin/orders?status=completed"
        className="col-span-2 rounded-card transition-transform active:scale-[0.98] lg:col-span-1"
      >
        <MetricCard label="Completed" value={formatCount(s.completed_orders)} icon={<CheckCircle2 />} sub="Ready or delivered" className="h-full hover:border-primary-300" />
      </Link>
    </section>
  );
}

async function Recent() {
  const orders = await recentOrders(5);
  return (
    <section aria-labelledby="recent-title" className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <h2 id="recent-title" className="text-sheet-title font-bold tracking-tight">
          Recent orders
        </h2>
        {orders.length > 0 && (
          <Link href="/admin/orders" className={buttonVariants({ variant: "link" })}>
            View all <ArrowRight className="size-4" />
          </Link>
        )}
      </div>
      {orders.length === 0 ? (
        <div className="frost-panel rounded-card border border-border">
          <EmptyState icon={<ClipboardList />} title="No orders yet" line="Share your order link with teams. New orders appear here." />
        </div>
      ) : (
        <>
          <OrderCards orders={orders} />
          <OrdersTable orders={orders} />
        </>
      )}
    </section>
  );
}

export default async function DashboardPage() {
  await requireOwner();
  return (
    <>
      <Suspense fallback={<div className="grid h-48 animate-pulse grid-cols-2 gap-3 rounded-card bg-surface-alt lg:h-24" />}>
        <Stats />
      </Suspense>
      <Suspense fallback={<div className="h-64 animate-pulse rounded-card bg-surface-alt" />}>
        <Recent />
      </Suspense>
    </>
  );
}
