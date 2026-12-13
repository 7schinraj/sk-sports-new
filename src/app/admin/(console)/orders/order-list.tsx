import { ChevronRight, Phone, Users } from "lucide-react";
import Link from "next/link";
import { StatusPill } from "@/components/ui/badge";
import type { OrderSummaryRow } from "@/lib/database.types";
import { formatDateTime, formatRelativeDay } from "@/lib/format";
import { formatPhone } from "@/lib/utils";

type Row = Pick<
  OrderSummaryRow,
  "id" | "order_number" | "team_name" | "contact_name" | "mobile" | "status" | "created_at" | "member_count"
>;

/** Phones and tablets: one tappable card per order. Never a squeezed table. */
export function OrderCards({ orders }: { orders: Row[] }) {
  return (
    <ul className="space-y-3 lg:hidden">
      {orders.map((o) => (
        <li key={o.id}>
          <Link
            href={`/admin/orders/${o.id}`}
            className="block space-y-3 rounded-sheet border border-border bg-surface p-4 shadow-sm transition-all active:scale-[0.99] hover:border-primary-300"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate text-body font-bold tracking-tight">{o.team_name}</p>
                <p className="text-caption font-semibold text-primary-700 tabular-nums">{o.order_number}</p>
              </div>
              <StatusPill status={o.status} />
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-footnote text-text-muted">
              <span className="inline-flex items-center gap-1.5">
                <Users className="size-3.5" aria-hidden />
                <span className="font-semibold text-text tabular-nums">{o.member_count}</span> members
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Phone className="size-3.5" aria-hidden />
                <span className="tabular-nums">{formatPhone(o.mobile)}</span>
              </span>
            </div>
            <div className="flex items-center justify-between border-t border-border pt-2.5 text-caption text-text-muted">
              <span className="truncate">
                {o.contact_name} · {formatRelativeDay(o.created_at)}
              </span>
              <span className="inline-flex shrink-0 items-center font-semibold text-primary-700">
                View <ChevronRight className="size-4" aria-hidden />
              </span>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** Desktop (≥1024px): table. The order number cell carries a stretched link, so the whole row is clickable. */
export function OrdersTable({ orders }: { orders: Row[] }) {
  return (
    <div className="hidden overflow-hidden rounded-card border border-border bg-surface lg:block">
      <table className="w-full text-left">
        <thead className="border-b border-border bg-surface-alt text-caption font-bold tracking-wide text-text-muted uppercase">
          <tr>
            <th scope="col" className="p-3.5 pl-5">Order</th>
            <th scope="col" className="p-3.5">Team</th>
            <th scope="col" className="p-3.5">Contact</th>
            <th scope="col" className="p-3.5 text-right">Members</th>
            <th scope="col" className="p-3.5">Status</th>
            <th scope="col" className="p-3.5 pr-5 text-right">Received</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border text-footnote">
          {orders.map((o) => (
            <tr key={o.id} className="relative transition-colors hover:bg-neutral-50/70 focus-within:bg-primary-50/40">
              <td className="p-3.5 pl-5 font-semibold whitespace-nowrap text-primary-700 tabular-nums">
                <Link href={`/admin/orders/${o.id}`} className="after:absolute after:inset-0 focus-visible:outline-none">
                  {o.order_number}
                </Link>
              </td>
              <td className="max-w-[260px] truncate p-3.5 text-label font-semibold text-text">{o.team_name}</td>
              <td className="p-3.5">
                <p className="max-w-[200px] truncate text-text">{o.contact_name}</p>
                <p className="text-caption text-text-muted tabular-nums">{formatPhone(o.mobile)}</p>
              </td>
              <td className="p-3.5 text-right text-label font-semibold tabular-nums">{o.member_count}</td>
              <td className="p-3.5">
                <StatusPill status={o.status} bordered />
              </td>
              <td className="p-3.5 pr-5 text-right whitespace-nowrap text-text-muted tabular-nums">
                {formatDateTime(o.created_at)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
