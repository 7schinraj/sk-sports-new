import { cn } from "@/lib/utils";

/** 16px ring spinner used inside buttons (Style Guide: Loading). */
export function Spinner({ light, className }: { light?: boolean; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "inline-block size-4 animate-spin rounded-pill border-2 border-t-transparent",
        light ? "border-white border-t-transparent" : "border-primary-600 border-t-transparent",
        className,
      )}
    />
  );
}
