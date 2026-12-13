"use client";

import { Check } from "lucide-react";
import { useId } from "react";
import { cn } from "@/lib/utils";
import { FieldError, Label } from "./field";

// Tonal selection chips (Style Guide: Size/colour selector). Used for Size and Sleeve type —
// a tap is faster than a dropdown on phones. Implemented as a radio group for accessibility.

export type ChipOption<T extends string> = { value: T; label: string };

export function ChipGroup<T extends string>({
  label,
  options,
  value,
  onChange,
  required,
  error,
  name,
  className,
}: {
  label: string;
  options: readonly ChipOption<T>[];
  value: T | undefined;
  onChange: (value: T) => void;
  required?: boolean;
  error?: string;
  name?: string;
  className?: string;
}) {
  const id = useId();
  const groupName = name ?? id;

  return (
    <fieldset className={cn("space-y-1.5", className)} aria-invalid={!!error || undefined}>
      <legend className="mb-1.5">
        <Label required={required}>{label}</Label>
      </legend>
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={label}>
        {options.map((opt) => {
          const selected = opt.value === value;
          return (
            <label
              key={opt.value}
              className={cn(
                "relative inline-flex h-11 min-w-12 cursor-pointer items-center justify-center gap-1.5 rounded-pill border px-4 text-label font-medium tabular-nums transition-all duration-150 select-none active:scale-95",
                "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-primary-600",
                selected
                  ? "border-primary-600 bg-primary-50 font-semibold text-primary-700 shadow-sm"
                  : "border-border bg-surface text-text hover:border-primary-300",
                error && !selected && "border-danger/60",
              )}
            >
              <input
                type="radio"
                name={groupName}
                value={opt.value}
                checked={selected}
                onChange={() => onChange(opt.value)}
                className="sr-only"
              />
              {selected && <Check className="size-3.5" aria-hidden />}
              {opt.label}
            </label>
          );
        })}
      </div>
      <FieldError>{error}</FieldError>
    </fieldset>
  );
}
