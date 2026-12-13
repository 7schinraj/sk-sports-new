import { AlertCircle } from "lucide-react";
import type { ComponentProps, ReactNode, TextareaHTMLAttributes } from "react";
import { useId } from "react";
import { cn } from "@/lib/utils";

// Recipes from docs/STYLE_GUIDE.md → Components → Inputs.
// Inputs are 48px tall with 16px text on mobile so iOS does not zoom.

const controlBase =
  "w-full rounded-pill border border-border bg-surface text-input text-text placeholder:text-text-subtle transition-colors focus:border-primary-600 focus:outline-none focus-visible:outline-none focus:ring-1 focus:ring-primary-600 disabled:opacity-50";

const controlError = "border-danger ring-1 ring-danger focus:border-danger focus:ring-danger";

export function Label({
  htmlFor,
  required,
  optional,
  children,
}: {
  htmlFor?: string;
  required?: boolean;
  optional?: boolean;
  children: ReactNode;
}) {
  return (
    <label htmlFor={htmlFor} className="block text-footnote font-medium text-text">
      {children}
      {required && (
        <span className="ml-0.5 text-primary-700" aria-hidden>
          *
        </span>
      )}
      {optional && <span className="ml-1.5 text-micro font-normal text-text-muted">Optional</span>}
    </label>
  );
}

export function FieldError({ id, children }: { id?: string; children?: ReactNode }) {
  if (!children) return null;
  return (
    <p id={id} role="alert" className="mt-1 flex items-center gap-1 pl-1 text-caption font-medium text-danger">
      <AlertCircle className="size-3.5 shrink-0" aria-hidden />
      {children}
    </p>
  );
}

export function FieldHint({ id, children }: { id?: string; children?: ReactNode }) {
  if (!children) return null;
  return (
    <p id={id} className="mt-1 pl-1 text-caption text-text-muted">
      {children}
    </p>
  );
}

type FieldProps = {
  label: string;
  required?: boolean;
  optional?: boolean;
  error?: string;
  hint?: string;
  className?: string;
};

export function TextField({
  label,
  required,
  optional,
  error,
  hint,
  className,
  id,
  prefix,
  ...props
}: FieldProps & Omit<ComponentProps<"input">, "prefix"> & { prefix?: string }) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const msgId = `${inputId}-msg`;
  const describedBy = error || hint ? msgId : undefined;

  return (
    <div className={cn("space-y-1", className)}>
      <Label htmlFor={inputId} required={required} optional={optional}>
        {label}
      </Label>
      {prefix ? (
        <div
          className={cn(
            "flex h-12 items-center rounded-pill border border-border bg-surface px-3.5 transition-colors focus-within:border-primary-600 focus-within:ring-1 focus-within:ring-primary-600",
            error && controlError,
          )}
        >
          <span className="mr-2.5 border-r border-border pr-2.5 text-body font-medium text-text-muted tabular-nums">
            {prefix}
          </span>
          <input
            id={inputId}
            aria-invalid={!!error || undefined}
            aria-describedby={describedBy}
            required={required}
            className="h-full w-full min-w-0 bg-transparent text-input text-text placeholder:text-text-subtle focus:outline-none focus-visible:outline-none"
            {...props}
          />
        </div>
      ) : (
        <input
          id={inputId}
          aria-invalid={!!error || undefined}
          aria-describedby={describedBy}
          required={required}
          className={cn(controlBase, "h-12 px-4", error && controlError)}
          {...props}
        />
      )}
      {error ? <FieldError id={msgId}>{error}</FieldError> : <FieldHint id={msgId}>{hint}</FieldHint>}
    </div>
  );
}

export function TextAreaField({
  label,
  required,
  optional,
  error,
  hint,
  className,
  id,
  rows = 3,
  ...props
}: FieldProps & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const msgId = `${inputId}-msg`;

  return (
    <div className={cn("space-y-1", className)}>
      <Label htmlFor={inputId} required={required} optional={optional}>
        {label}
      </Label>
      <textarea
        id={inputId}
        rows={rows}
        aria-invalid={!!error || undefined}
        aria-describedby={error || hint ? msgId : undefined}
        required={required}
        // Textareas use the 28px card radius, not a pill (Style Guide: Shape).
        className={cn(controlBase, "resize-none rounded-card p-3.5", error && controlError)}
        {...props}
      />
      {error ? <FieldError id={msgId}>{error}</FieldError> : <FieldHint id={msgId}>{hint}</FieldHint>}
    </div>
  );
}
