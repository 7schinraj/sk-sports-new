import { ViewTransition, type ReactNode } from "react";
import { Logo } from "@/components/brand/logo";
import { cn } from "@/lib/utils";

/** Sticky glass app bar, 52px (Style Guide: Navigation → AppBar). */
export function AppBar({
  right,
  className,
}: {
  right?: ReactNode;
  className?: string;
}) {
  return (
    <header
      className={cn(
        "glass sticky top-0 z-30 border-x-0 border-t-0 border-b pt-[var(--safe-top)]",
        className,
      )}
    >
      <div className="mx-auto flex h-[var(--app-bar-h)] max-w-content items-center justify-between px-4">
        <Logo />
        {right}
      </div>
    </header>
  );
}

/**
 * Fixed glass action bar at the bottom of the screen. The customer site has no bottom nav,
 * so it sits at bottom: 0 with safe-area padding. Pages using it pad their bottom by ~120px.
 */
export function StickyActionBar({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <ViewTransition name="action-bar" share="bar" default="bar">
      <div
        className={cn(
          "glass fixed inset-x-0 bottom-0 z-30 border-x-0 border-t border-b-0 px-3 pt-3 pb-[calc(0.75rem+var(--safe-bottom))]",
          className,
        )}
      >
        <div className="mx-auto flex max-w-content items-center justify-between gap-3">
          {children}
        </div>
      </div>
    </ViewTransition>
  );
}
