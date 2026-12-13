"use client";

import { X } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Bottom sheet on phones, centred dialog from 640px (Style Guide: Overlays).
 * Built on the native <dialog> element: focus trap, Escape and aria-modal come free.
 */
export function Sheet({
  open,
  onOpenChange,
  title,
  description,
  children,
  footer,
  dismissible = true,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children?: ReactNode;
  footer?: ReactNode;
  /** false while an action is running, so the sheet can't be closed mid-submit. */
  dismissible?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby="sheet-title"
      onCancel={(e) => {
        e.preventDefault();
        if (dismissible) onOpenChange(false);
      }}
      onClick={(e) => {
        if (dismissible && e.target === e.currentTarget) onOpenChange(false);
      }}
      className={cn(
        "sheet fixed inset-x-0 bottom-0 top-auto m-0 flex max-h-[85vh] w-full max-w-none flex-col overflow-hidden rounded-t-sheet border border-border bg-surface p-0 text-text shadow-xl",
        "sm:inset-0 sm:m-auto sm:h-fit sm:max-w-sheet sm:rounded-sheet",
        !open && "hidden",
      )}
    >
      <div className="flex items-start justify-between gap-3 border-b border-border px-5 py-4">
        <div>
          <h2 id="sheet-title" className="text-sheet-title font-bold tracking-tight">
            {title}
          </h2>
          {description && <p className="mt-0.5 text-footnote text-text-muted">{description}</p>}
        </div>
        {dismissible && (
          <button
            type="button"
            aria-label="Close"
            onClick={() => onOpenChange(false)}
            className="-mr-2 flex size-10 shrink-0 items-center justify-center rounded-pill text-text-muted hover:bg-surface-alt"
          >
            <X className="size-5" />
          </button>
        )}
      </div>
      {children && <div className="space-y-4 overflow-y-auto p-5">{children}</div>}
      {footer && <div className="border-t border-border p-4 pb-[calc(1rem+var(--safe-bottom))]">{footer}</div>}
    </dialog>
  );
}
