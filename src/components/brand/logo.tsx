import { useId } from "react";
import { cn } from "@/lib/utils";

/*
 * SK SPORTS logo mark — Style Guide recipe: a 28%-radius rounded square with a
 * primary-400 → primary-600 gradient and a white monogram. The "SK" is drawn as
 * vector strokes (not a font), so it looks identical on every phone and in the PDF.
 * Keep in sync with public/brand/logo-mark.svg and src/app/icon.svg.
 */
export const LOGO_S =
  "M43 34.5C40.6 31.1 36.9 29.5 32.6 29.5C26.6 29.5 22.6 32.6 22.6 37.3C22.6 42.6 27.6 44.5 33 45.8C38.9 47.2 44 49.5 44 55.6C44 60.9 39.4 64.5 33 64.5C28 64.5 23.9 62.6 21.4 59.2";
export const LOGO_K = ["M57 29.5V64.5", "M77.5 29.5L60.2 48", "M64.6 43.4L78.6 64.5"];

export function LogoMark({ size = 28, className, title }: { size?: number; className?: string; title?: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      className={cn("shrink-0", className)}
    >
      <defs>
        <linearGradient id={`${id}-bg`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FB923C" />
          <stop offset="1" stopColor="#EA580C" />
        </linearGradient>
        <radialGradient id={`${id}-gloss`} cx="0.25" cy="0.1" r="0.85">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.32" />
          <stop offset="0.55" stopColor="#FFFFFF" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="100" height="100" rx="28" fill={`url(#${id}-bg)`} />
      <rect width="100" height="100" rx="28" fill={`url(#${id}-gloss)`} />
      <rect x="0.75" y="0.75" width="98.5" height="98.5" rx="27.25" fill="none" stroke="#FFFFFF" strokeOpacity="0.22" strokeWidth="1.5" />
      <g fill="none" stroke="#FFFFFF" strokeWidth="9.5" strokeLinecap="round" strokeLinejoin="round" transform="translate(8.2 3) skewX(-9)">
        <path d={LOGO_S} />
        {LOGO_K.map((d) => (
          <path key={d} d={d} />
        ))}
      </g>
    </svg>
  );
}

/** Logo mark + wordmark. 28px in the app bar, 32px in the admin sidebar. */
export function Logo({ size = 28, wordmark = true, className }: { size?: number; wordmark?: boolean; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark size={size} className="drop-shadow-[0_2px_6px_rgba(234,88,12,0.25)]" title={wordmark ? undefined : "SK SPORTS"} />
      {wordmark && (
        <span className="text-wordmark leading-none font-bold tracking-tight text-text">
          SK <span className="font-semibold text-primary-700">SPORTS</span>
        </span>
      )}
    </span>
  );
}
