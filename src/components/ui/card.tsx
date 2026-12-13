import { AlertCircle, ShieldCheck } from "lucide-react";
import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Section card: 16px radius, hairline, soft shadow (Style Guide: Content card). Never glass. */
export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("space-y-3 rounded-sheet border border-border bg-surface p-4 shadow-sm sm:p-5", className)}
      {...props}
    />
  );
}

export function CardHeader({
  icon,
  title,
  subtitle,
  action,
}: {
  icon?: ReactNode;
  title: ReactNode;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-3">
      <div className="flex min-w-0 items-center gap-3">
        {icon && (
          <span className="flex size-10 shrink-0 items-center justify-center rounded-pill bg-primary-50 text-primary-700 [&_svg]:size-5">
            {icon}
          </span>
        )}
        <div className="min-w-0">
          <h2 className="truncate text-body font-bold tracking-tight text-text">{title}</h2>
          {subtitle && <p className="text-footnote text-text-muted">{subtitle}</p>}
        </div>
      </div>
      {action}
    </div>
  );
}

/** Admin metric card: frosted over admin-canvas. */
export function MetricCard({
  label,
  value,
  sub,
  icon,
  className,
}: {
  label: string;
  value: ReactNode;
  sub?: string;
  icon?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("frost-panel rounded-card border border-border p-4", className)}>
      <div className="flex items-center justify-between gap-2">
        <p className="text-caption font-medium text-text-muted">{label}</p>
        {icon && <span className="text-primary-700 [&_svg]:size-4">{icon}</span>}
      </div>
      <p className="mt-1 text-[22px] leading-tight font-bold tracking-tight text-text tabular-nums">{value}</p>
      {sub && <p className="mt-0.5 text-micro font-normal text-text-muted">{sub}</p>}
    </div>
  );
}

export function Notice({
  tone = "info",
  children,
  className,
}: {
  tone?: "info" | "error" | "success";
  children: ReactNode;
  className?: string;
}) {
  const tones = {
    info: "border-primary-200/60 bg-primary-50/60 text-primary-700",
    error: "border-red-200 bg-red-50 text-danger",
    success: "border-emerald-200 bg-emerald-50/70 text-emerald-700",
  } as const;
  const Icon = tone === "error" ? AlertCircle : ShieldCheck;
  return (
    <div
      role={tone === "error" ? "alert" : undefined}
      className={cn("flex items-start gap-2 rounded-sheet border p-3 text-footnote", tones[tone], className)}
    >
      <Icon className="mt-0.5 size-4 shrink-0" aria-hidden />
      <div>{children}</div>
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  line,
  action,
}: {
  icon: ReactNode;
  title: string;
  line?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mx-auto flex max-w-sm flex-col items-center py-16 text-center">
      <span className="mb-4 flex size-14 items-center justify-center rounded-pill bg-surface-alt text-text-muted [&_svg]:size-6">
        {icon}
      </span>
      <p className="text-[17px] font-semibold text-text">{title}</p>
      {line && <p className="mt-1 mb-5 text-footnote text-text-muted">{line}</p>}
      {action}
    </div>
  );
}
