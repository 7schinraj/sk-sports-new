import { cva, type VariantProps } from "class-variance-authority";
import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";
import { Spinner } from "./spinner";

// Recipes from docs/STYLE_GUIDE.md → Components → Buttons. One primary per screen.
export const buttonVariants = cva(
  "inline-flex select-none items-center justify-center gap-2 rounded-pill font-semibold whitespace-nowrap transition-all duration-150 disabled:pointer-events-none disabled:opacity-60 [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary:
          "bg-primary text-on-primary hover:bg-primary-hover active:scale-[0.98]",
        outline:
          "border border-primary bg-surface text-primary-700 hover:bg-primary-50 active:scale-95",
        secondary:
          "border border-border bg-surface text-text hover:bg-surface-alt active:scale-[0.98]",
        tonal:
          "bg-primary-50 text-primary-700 hover:bg-primary-100 active:scale-95",
        ghost: "text-text-muted hover:bg-surface-alt hover:text-text active:scale-95",
        destructive:
          "border border-red-200 bg-red-50 text-danger hover:bg-red-100 active:scale-95",
        success:
          "bg-emerald-600 text-white shadow-sm hover:bg-emerald-700 active:scale-[0.98]",
        link: "h-auto rounded-none px-0 font-medium text-primary-700 hover:underline",
      },
      size: {
        lg: "h-12 px-5 text-body",
        md: "h-11 px-4 text-label",
        sm: "h-9 px-4 text-footnote",
        pill: "h-8 px-3 text-caption",
      },
      block: { true: "w-full" },
    },
    compoundVariants: [
      { variant: "primary", size: "lg", className: "shadow-primary" },
      { variant: "primary", size: ["md", "sm"], className: "shadow-sm" },
      { variant: "link", className: "h-auto px-0 text-footnote" },
    ],
    defaultVariants: { variant: "primary", size: "md" },
  },
);

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  loading?: boolean;
  loadingText?: string;
}

export function Button({
  className,
  variant,
  size,
  block,
  loading,
  loadingText,
  children,
  disabled,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(buttonVariants({ variant, size, block }), className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading ? (
        <>
          <Spinner light={variant === "primary" || variant === "success" || !variant} />
          {loadingText ?? children}
        </>
      ) : (
        children
      )}
    </button>
  );
}

/** Round icon-only button. Always pass `aria-label`. */
export function IconButton({
  className,
  bordered,
  type = "button",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { bordered?: boolean; "aria-label": string }) {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex size-11 shrink-0 items-center justify-center rounded-pill text-text-muted transition-all duration-150 hover:bg-surface-alt hover:text-text active:scale-95 disabled:opacity-50 [&_svg]:size-5",
        bordered && "size-10 border border-border bg-surface [&_svg]:size-4",
        className,
      )}
      {...props}
    />
  );
}
