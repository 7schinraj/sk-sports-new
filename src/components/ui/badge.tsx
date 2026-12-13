import { CheckCircle2, Clock, Loader, XCircle } from "lucide-react";
import type { ReactNode } from "react";
import type { OrderStatus } from "@/lib/database.types";
import { cn } from "@/lib/utils";

export type { OrderStatus };

// Status pills pair a 100 fill with an 800 text, plus a word and an icon (Style Guide: Colour).
const STATUS: Record<OrderStatus, { label: string; className: string; Icon: typeof Clock }> = {
  pending: { label: "Pending", className: "bg-amber-100 text-amber-800 border-amber-200", Icon: Clock },
  processing: { label: "Processing", className: "bg-blue-100 text-blue-800 border-blue-200", Icon: Loader },
  completed: {
    label: "Completed",
    className: "bg-emerald-100 text-emerald-800 border-emerald-200",
    Icon: CheckCircle2,
  },
  cancelled: { label: "Cancelled", className: "bg-red-100 text-red-800 border-red-200", Icon: XCircle },
};

export const STATUS_LABEL = Object.fromEntries(
  Object.entries(STATUS).map(([k, v]) => [k, v.label]),
) as Record<OrderStatus, string>;

export function StatusPill({
  status,
  bordered,
  className,
}: {
  status: OrderStatus;
  bordered?: boolean;
  className?: string;
}) {
  const s = STATUS[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-pill px-2.5 py-1 text-micro font-bold whitespace-nowrap",
        s.className,
        bordered ? "border" : "border-transparent",
        className,
      )}
    >
      <s.Icon className="size-3" aria-hidden />
      {s.label}
    </span>
  );
}

/** Small orange tag, e.g. "Optional", "Duplicate number". */
export function Tag({
  tone = "primary",
  children,
  className,
}: {
  tone?: "primary" | "neutral" | "danger" | "warning";
  children: ReactNode;
  className?: string;
}) {
  const tones = {
    primary: "bg-primary-50 text-primary-700 border-primary-200",
    neutral: "bg-surface-alt text-text-muted border-border",
    danger: "bg-red-50 text-danger border-red-200",
    warning: "bg-amber-50 text-amber-800 border-amber-200",
  } as const;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-pill border px-2 py-0.5 text-micro font-bold whitespace-nowrap",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
