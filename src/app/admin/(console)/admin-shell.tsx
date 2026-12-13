"use client";

import { ClipboardList, ExternalLink, LayoutDashboard, LogOut, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { Logo } from "@/components/brand/logo";
import { cn } from "@/lib/utils";
import { logout } from "../actions";

const NAV = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/orders", label: "Orders", icon: ClipboardList, exact: false },
] as const;

function titleFor(pathname: string) {
  if (pathname === "/admin") return "Dashboard";
  if (pathname === "/admin/orders") return "Orders";
  if (pathname.startsWith("/admin/orders/")) return "Order details";
  return "Admin";
}

function SidebarContent({ email, pathname, onNavigate }: { email: string; pathname: string; onNavigate?: () => void }) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex h-[var(--admin-header-h)] items-center gap-2.5 border-b border-border px-5">
        <Logo size={32} wordmark={false} />
        <div className="min-w-0 leading-tight">
          <p className="text-wordmark font-semibold tracking-tight">SK SPORTS</p>
          <p className="flex items-center gap-1.5 text-micro font-semibold text-text-muted">
            Admin console <span className="size-1.5 rounded-pill bg-emerald-500" aria-hidden />
          </p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 p-3" aria-label="Admin">
        {NAV.map(({ href, label, icon: Icon, exact }) => {
          const active = exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
          return (
            <Link
              key={href}
              href={href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex h-11 w-full items-center gap-3 rounded-pill px-3.5 text-label font-medium transition-colors",
                active ? "bg-primary font-semibold text-on-primary shadow-sm" : "text-text-muted hover:bg-neutral-100/70 hover:text-text",
              )}
            >
              <Icon className="size-[18px]" aria-hidden />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="space-y-2 border-t border-border p-3">
        <a
          href="/order"
          target="_blank"
          rel="noopener noreferrer"
          className="flex h-10 items-center gap-2 rounded-pill px-3.5 text-footnote font-medium text-text-muted hover:bg-neutral-100/70 hover:text-text"
        >
          <ExternalLink className="size-4" aria-hidden /> Open order form
        </a>
        <div className="flex items-center gap-3 rounded-card border border-border bg-surface p-2.5">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-pill bg-primary-50 text-label font-bold text-primary-700 uppercase">
            {email.charAt(0) || "O"}
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-caption font-semibold">Owner</p>
            <p className="truncate text-micro font-normal text-text-muted">{email}</p>
          </div>
          <form action={logout}>
            <button
              type="submit"
              aria-label="Sign out"
              title="Sign out"
              className="flex size-9 items-center justify-center rounded-pill text-text-muted hover:bg-red-50 hover:text-danger"
            >
              <LogOut className="size-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export function AdminShell({ email, children }: { email: string; children: ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  // Escape closes the drawer; lock page scroll while it is open.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open]);

  return (
    <div className="min-h-screen bg-admin-canvas lg:flex">
      {/* Docked sidebar (≥1024px) */}
      <aside className="frost-sidebar sticky top-0 hidden h-screen w-[var(--sidebar-w)] shrink-0 border-r border-border shadow-sidebar lg:block">
        <SidebarContent email={email} pathname={pathname} />
      </aside>

      {/* Drawer (<1024px) */}
      <div className={cn("fixed inset-0 z-40 lg:hidden", open ? "pointer-events-auto" : "pointer-events-none")} aria-hidden={!open}>
        <div
          className={cn("scrim absolute inset-0 transition-opacity duration-300", open ? "opacity-100" : "opacity-0")}
          onClick={() => setOpen(false)}
        />
        <aside
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          className={cn(
            "absolute inset-y-0 left-0 w-[min(84vw,var(--sidebar-w))] bg-surface shadow-xl transition-transform duration-300 ease-[var(--ease-apple)]",
            open ? "translate-x-0" : "-translate-x-full",
          )}
        >
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close menu"
            className="absolute top-3 right-3 flex size-10 items-center justify-center rounded-pill text-text-muted hover:bg-surface-alt"
            tabIndex={open ? 0 : -1}
          >
            <X className="size-5" />
          </button>
          {open && <SidebarContent email={email} pathname={pathname} onNavigate={() => setOpen(false)} />}
        </aside>
      </div>

      <div className="min-w-0 flex-1">
        <header className="frost-header sticky top-0 z-30 flex h-[var(--admin-header-h)] items-center gap-3 border-b border-border px-4 sm:px-8">
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Open menu"
            className="-ml-2 flex size-11 items-center justify-center rounded-pill text-text hover:bg-surface-alt lg:hidden"
          >
            <Menu className="size-5" />
          </button>
          <h1 className="truncate text-title-sm font-bold tracking-tight sm:text-[20px]">{titleFor(pathname)}</h1>
        </header>
        <main className="mx-auto max-w-admin space-y-6 p-4 pb-16 sm:p-8">{children}</main>
      </div>
    </div>
  );
}
