"use client";

import { Check, ChevronDown } from "lucide-react";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

// Style Guide → Select (CustomSelect): pill trigger + white menu panel (shadow-lg, fade/zoom in).
// One primitive for selects (status, filters) and action menus (⋯).

type Align = "start" | "end";

function useDropdown() {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const menu = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        (root.current?.querySelector("[data-trigger]") as HTMLElement | null)?.focus();
      }
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        const items = [...(menu.current?.querySelectorAll<HTMLElement>("[role=menuitem],[role=option]") ?? [])];
        const i = items.indexOf(document.activeElement as HTMLElement);
        items[(i + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length]?.focus();
      }
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    // Focus the selected (or first) item for keyboard users.
    requestAnimationFrame(() =>
      (menu.current?.querySelector<HTMLElement>("[aria-selected=true]") ?? menu.current?.querySelector<HTMLElement>("[role=menuitem],[role=option]"))?.focus({ preventScroll: true }),
    );
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return { open, setOpen, root, menu };
}

const panel =
  "dropdown-in absolute top-[calc(100%+6px)] z-50 min-w-full overflow-y-auto rounded-sheet border border-border bg-white p-1 shadow-lg max-h-72";

/* ---------------- Select ---------------- */

export type SelectOption<T extends string> = { value: T; label: string; icon?: ReactNode; hint?: string };

export function Select<T extends string>({
  value,
  onChange,
  options,
  label,
  renderValue,
  align = "start",
  size = "md",
  className,
  triggerClassName,
}: {
  value: T;
  onChange: (v: T) => void;
  options: readonly SelectOption<T>[];
  /** Accessible name, e.g. "Sleeve". */
  label: string;
  renderValue?: (o: SelectOption<T>) => ReactNode;
  align?: Align;
  size?: "sm" | "md";
  className?: string;
  triggerClassName?: string;
}) {
  const { open, setOpen, root, menu } = useDropdown();
  const id = useId();
  const current = options.find((o) => o.value === value) ?? options[0];

  return (
    <div ref={root} className={cn("relative", className)}>
      <button
        type="button"
        data-trigger
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={id}
        aria-label={`${label}: ${current.label}`}
        onClick={() => setOpen((o) => !o)}
        className={cn(
          "flex w-full items-center justify-between gap-2 rounded-pill border border-border bg-white font-medium text-text shadow-sm transition-colors hover:border-primary-400",
          size === "sm" ? "h-9 px-3 text-footnote" : "h-11 px-3.5 text-label",
          open && "border-primary-600",
          triggerClassName,
        )}
      >
        <span className="flex min-w-0 items-center gap-1.5 truncate">{renderValue ? renderValue(current) : current.label}</span>
        <ChevronDown className={cn("size-4 shrink-0 text-text-muted transition-transform duration-200", open && "rotate-180")} aria-hidden />
      </button>
      {open && (
        <div ref={menu} id={id} role="listbox" aria-label={label} className={cn(panel, align === "end" ? "right-0" : "left-0")}>
          {options.map((o) => {
            const selected = o.value === value;
            return (
              <button
                key={o.value}
                type="button"
                role="option"
                aria-selected={selected}
                onClick={() => {
                  onChange(o.value);
                  setOpen(false);
                }}
                className={cn(
                  "flex w-full items-center gap-2.5 rounded-[8px] px-3 py-2.5 text-left text-footnote whitespace-nowrap outline-none focus-visible:bg-surface-alt",
                  selected ? "bg-primary-50 font-semibold text-primary-700" : "text-text hover:bg-surface-alt",
                )}
              >
                {o.icon && <span className="flex size-4 shrink-0 items-center justify-center [&_svg]:size-4">{o.icon}</span>}
                <span className="flex-1">
                  {o.label}
                  {o.hint && <span className="ml-1.5 text-caption font-normal text-text-muted tabular-nums">{o.hint}</span>}
                </span>
                {selected && <Check className="size-4 shrink-0" aria-hidden />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ---------------- Action menu (⋯) ---------------- */

export type MenuItem = { label: string; icon?: ReactNode; onSelect: () => void; danger?: boolean; href?: string; newTab?: boolean };

export function ActionMenu({
  trigger,
  label,
  items,
  align = "end",
}: {
  trigger: ReactNode;
  label: string;
  items: (MenuItem | "divider")[];
  align?: Align;
}) {
  const { open, setOpen, root, menu } = useDropdown();
  const id = useId();
  const itemClass = (danger?: boolean) =>
    cn(
      "flex w-full items-center gap-2.5 rounded-[8px] px-3 py-2.5 text-left text-footnote font-medium whitespace-nowrap outline-none focus-visible:bg-surface-alt [&_svg]:size-4",
      danger ? "text-danger hover:bg-red-50" : "text-text hover:bg-surface-alt",
    );

  return (
    <div ref={root} className="relative">
      <button
        type="button"
        data-trigger
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
        className={cn(
          "flex size-10 items-center justify-center rounded-pill border border-border bg-white text-text-muted shadow-sm transition-colors hover:text-text [&_svg]:size-[18px]",
          open && "border-primary-600 text-text",
        )}
      >
        {trigger}
      </button>
      {open && (
        <div ref={menu} id={id} role="menu" aria-label={label} className={cn(panel, "min-w-52", align === "end" ? "right-0" : "left-0")}>
          {items.map((it, i) =>
            it === "divider" ? (
              <div key={`d${i}`} role="separator" className="my-1 h-px bg-border" />
            ) : it.href ? (
              <a
                key={it.label}
                role="menuitem"
                href={it.href}
                target={it.newTab ? "_blank" : undefined}
                rel={it.newTab ? "noreferrer" : undefined}
                onClick={() => setOpen(false)}
                className={itemClass(it.danger)}
              >
                {it.icon}
                {it.label}
              </a>
            ) : (
              <button
                key={it.label}
                type="button"
                role="menuitem"
                onClick={() => {
                  setOpen(false);
                  it.onSelect();
                }}
                className={itemClass(it.danger)}
              >
                {it.icon}
                {it.label}
              </button>
            ),
          )}
        </div>
      )}
    </div>
  );
}
