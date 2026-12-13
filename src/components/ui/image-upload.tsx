"use client";

import { ImagePlus, RefreshCw, Trash2 } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { imageUrl, type UploadKind } from "@/lib/storage/shared";
import { UploadError, uploadFile } from "@/lib/storage/upload";
import { cn } from "@/lib/utils";

/**
 * One photo slot (e.g. "Front"). Tap → camera or gallery → uploads straight away with a
 * progress ring. Stores only the returned id through `onChange`.
 */
export function ImageUpload({
  kind,
  label,
  hint,
  value,
  onChange,
  onBusyChange,
  className,
}: {
  kind: UploadKind;
  label: string;
  hint?: string;
  value?: string;
  onChange: (id: string | undefined) => void;
  onBusyChange?: (busy: boolean) => void;
  className?: string;
}) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [localPreview, setLocalPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);

  const busy = progress !== null;

  useEffect(() => () => abortRef.current?.abort(), []);
  useEffect(() => () => void (localPreview && URL.revokeObjectURL(localPreview)), [localPreview]);

  const pick = () => inputRef.current?.click();

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    setLoaded(false);
    setLocalPreview(file.type.startsWith("image/") && !/hei[cf]/i.test(file.type) ? URL.createObjectURL(file) : null);
    setProgress(0);
    onBusyChange?.(true);
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    try {
      const id = await uploadFile(kind, file, { onProgress: setProgress, signal: ctrl.signal });
      onChange(id);
    } catch (e) {
      if ((e as Error).name !== "AbortError") {
        setError(e instanceof UploadError ? e.message : "Upload failed. Try again.");
        setLocalPreview(null);
      }
    } finally {
      setProgress(null);
      onBusyChange?.(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const cancel = () => abortRef.current?.abort();

  const remote = value ? imageUrl(value, { width: 360 }) : "";
  // Show the local photo instantly; swap to the stored one once it has loaded.
  const showLocal = !!localPreview && (busy || !loaded);

  return (
    <div className={cn("min-w-0 space-y-1.5", className)}>
      <p className="text-label font-semibold text-text">{label}</p>
      <div
        className={cn(
          "group relative aspect-[4/5] overflow-hidden rounded-sheet border transition-all",
          value || busy || localPreview
            ? "border-border bg-surface-alt"
            : "border-dashed border-primary-300 bg-primary-50/50 hover:border-primary-500 hover:bg-primary-50",
          error && "border-danger",
        )}
      >
        {/* Stored image */}
        {remote && (
          // eslint-disable-next-line @next/next/no-img-element -- Cloudinary already resizes and converts
          <img
            src={remote}
            alt={`${label} design`}
            onLoad={() => setLoaded(true)}
            className={cn("absolute inset-0 size-full object-contain transition-opacity duration-300", showLocal ? "opacity-0" : "opacity-100")}
          />
        )}
        {/* Local preview while uploading */}
        {showLocal && (
          // eslint-disable-next-line @next/next/no-img-element -- blob: preview
          <img src={localPreview} alt="" className="absolute inset-0 size-full object-contain" />
        )}

        {!value && !busy && !localPreview && (
          <button
            type="button"
            onClick={pick}
            className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-3 text-center active:scale-[0.98]"
          >
            <span className="flex size-12 items-center justify-center rounded-pill bg-white text-primary-600 shadow-sm transition-transform group-hover:scale-105">
              <ImagePlus className="size-6" aria-hidden />
            </span>
            <span className="text-footnote font-semibold text-primary-700">Add photo</span>
            {hint && <span className="text-caption leading-tight text-text-muted">{hint}</span>}
          </button>
        )}

        {busy && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-white/60 backdrop-blur-[2px]">
            <ProgressRing value={progress ?? 0} />
            <button type="button" onClick={cancel} className="rounded-pill px-3 py-1 text-caption font-semibold text-text-muted hover:bg-white">
              Cancel
            </button>
          </div>
        )}

        {value && !busy && (
          <div className="absolute inset-x-2 bottom-2 flex justify-center gap-2">
            <button
              type="button"
              onClick={pick}
              className="glass inline-flex h-9 items-center gap-1.5 rounded-pill px-3 text-caption font-semibold text-text shadow-sm active:scale-95"
            >
              <RefreshCw className="size-3.5" aria-hidden /> Change
            </button>
            <button
              type="button"
              aria-label={`Remove ${label.toLowerCase()} photo`}
              onClick={() => {
                onChange(undefined);
                setLocalPreview(null);
              }}
              className="glass inline-flex size-9 items-center justify-center rounded-pill text-danger shadow-sm active:scale-95"
            >
              <Trash2 className="size-4" aria-hidden />
            </button>
          </div>
        )}
      </div>
      {error && (
        <p role="alert" className="text-caption font-medium text-danger">
          {error}
        </p>
      )}
      <input
        ref={inputRef}
        id={inputId}
        type="file"
        accept="image/*"
        className="sr-only"
        tabIndex={-1}
        aria-label={`Upload ${label.toLowerCase()} photo`}
        onChange={(e) => onFile(e.target.files?.[0])}
      />
    </div>
  );
}

function ProgressRing({ value }: { value: number }) {
  const r = 18;
  const c = 2 * Math.PI * r;
  const pct = Math.round(value * 100);
  return (
    <div className="relative size-14" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Uploading">
      <svg viewBox="0 0 44 44" className="size-full -rotate-90">
        <circle cx="22" cy="22" r={r} fill="none" stroke="var(--color-primary-100)" strokeWidth="4" />
        <circle
          cx="22"
          cy="22"
          r={r}
          fill="none"
          stroke="var(--color-primary-600)"
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - value)}
          className="transition-[stroke-dashoffset] duration-200"
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-caption font-bold text-primary-700 tabular-nums">{pct}%</span>
    </div>
  );
}
