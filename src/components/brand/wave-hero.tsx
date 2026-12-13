import { useId, type CSSProperties, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/*
 * Style Guide → WaveHero, premium pass.
 * - Each layer holds two identical wave periods across a 200%-wide SVG, so sliding it
 *   by -50% loops with no seam or jump.
 * - Layers drift sideways at different speeds and gently rise and fall (parallax depth).
 * - Soft orange gradients, a thin light crest on the front wave and two slow glows.
 * Transform/opacity only (GPU-cheap) and fully still under prefers-reduced-motion.
 */

const W = 1440; // one tile; the SVG draws two tiles (2880) and slides by one.

/** Smooth sine-like wave from quadratic curves; `wavelength` must divide 1440. */
function wavePath(baseline: number, amplitude: number, wavelength: number, phase = 0, closed = true) {
  const half = wavelength / 2;
  const start = -wavelength + (phase % wavelength);
  let d = `M${start},${baseline} Q${start + half / 2},${baseline - amplitude * 2} ${start + half},${baseline}`;
  for (let x = start + half; x < W * 2 + wavelength; x += half) d += ` T${x + half},${baseline}`;
  return closed ? `${d} L${W * 2 + wavelength},220 L${start},220 Z` : d;
}

const LAYERS = [
  { key: "back", drift: "46s", bob: "11s", bobDelay: "0s", from: "--color-primary-100", to: "--color-primary-200", d: wavePath(92, 18, 1440, 360) },
  { key: "mid", drift: "30s", bob: "9s", bobDelay: "-3s", from: "--color-primary-200", to: "--color-primary-300", d: wavePath(118, 14, 720, 180) },
  { key: "front", drift: "21s", bob: "7s", bobDelay: "-5s", from: "--color-primary-300", to: "--color-primary-500", d: wavePath(146, 11, 480, 0) },
] as const;

const CREST = wavePath(146, 11, 480, 0, false);

export function WaveHero({ children, compact, className }: { children: ReactNode; compact?: boolean; className?: string }) {
  const uid = useId().replace(/:/g, "");
  return (
    <div
      className={cn(
        "wave-hero relative isolate flex flex-col justify-end overflow-hidden bg-white",
        compact ? "min-h-[128px] pt-4 pb-5" : "min-h-[196px] pt-4 pb-9 md:min-h-[236px]",
        className,
      )}
    >
      {/* Ambient glows */}
      <div aria-hidden className="wave-glow wave-glow-a" />
      <div aria-hidden className="wave-glow wave-glow-b" />

      {/* Waves sit in the lower part of the hero */}
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-[78%]">
        {LAYERS.map((l) => (
          <div
            key={l.key}
            className={cn("wave-bob absolute inset-0", `wave-${l.key}`)}
            style={{ "--wave-bob": l.bob, animationDelay: l.bobDelay } as CSSProperties}
          >
            <svg
              className="wave-layer"
              style={{ "--wave-speed": l.drift } as CSSProperties}
              viewBox={`0 0 ${W * 2} 220`}
              preserveAspectRatio="none"
            >
              <defs>
                <linearGradient id={`${uid}-${l.key}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor={`var(${l.to})`} />
                  <stop offset="1" stopColor={`var(${l.from})`} stopOpacity="0.35" />
                </linearGradient>
              </defs>
              <path fill={`url(#${uid}-${l.key})`} d={l.d} />
              {l.key === "front" && (
                <path d={CREST} fill="none" stroke="#fff" strokeOpacity="0.55" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
              )}
            </svg>
          </div>
        ))}
      </div>

      {/* Fade the waves into the white page below, and keep the top airy */}
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-b from-transparent via-white/75 via-60% to-white" />
      <div aria-hidden className="absolute inset-x-0 top-0 h-1/3 bg-linear-to-b from-white to-transparent" />

      <div className="relative mx-auto w-full max-w-content px-4">{children}</div>
    </div>
  );
}
