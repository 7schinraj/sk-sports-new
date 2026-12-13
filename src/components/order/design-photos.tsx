import { Maximize2 } from "lucide-react";
import { imageUrl, originalUrl } from "@/lib/storage/shared";

/** Front/back design photos. Each opens full size in a new tab. Renders nothing when empty. */
export function DesignPhotos({ front, back, size = 360 }: { front?: string | null; back?: string | null; size?: number }) {
  const items = [
    { label: "Front", id: front },
    { label: "Back", id: back },
  ].filter((i): i is { label: string; id: string } => !!i.id);
  if (items.length === 0) return null;

  return (
    <div className="grid grid-cols-2 gap-3">
      {items.map(({ label, id }) => (
        <a
          key={label}
          href={originalUrl(id)}
          target="_blank"
          rel="noreferrer"
          className="group relative block aspect-[4/5] overflow-hidden rounded-sheet border border-border bg-surface-alt"
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- Cloudinary resizes and converts */}
          <img
            src={imageUrl(id, { width: size })}
            alt={`${label} design`}
            loading="lazy"
            className="size-full object-contain transition-transform duration-300 group-hover:scale-[1.03]"
          />
          <span className="glass absolute top-2 left-2 rounded-pill px-2.5 py-1 text-micro font-bold tracking-wide text-text uppercase">
            {label}
          </span>
          <span className="glass absolute top-2 right-2 flex size-7 items-center justify-center rounded-pill text-text-muted opacity-80 group-hover:opacity-100">
            <Maximize2 className="size-3.5" aria-hidden />
            <span className="sr-only">Open full size</span>
          </span>
        </a>
      ))}
    </div>
  );
}
