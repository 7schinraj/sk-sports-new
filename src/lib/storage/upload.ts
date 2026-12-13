"use client";

import { UPLOAD_KINDS, type UploadKind } from "./shared";

// Browser upload: get a signature from our API, then send the file straight to Cloudinary
// with progress. Returns the public_id to store.

export class UploadError extends Error {}

type SignResponse =
  | { ok: true; url: string; fields: Record<string, string>; publicId: string; maxBytes: number }
  | { ok: false; error: string };

/** Big photos are shrunk in the browser first (faster on mobile data, under the 10 MB limit). */
async function shrinkIfNeeded(file: File, maxBytes: number): Promise<Blob> {
  const resizable = ["image/jpeg", "image/png", "image/webp"].includes(file.type);
  if (!resizable || file.size <= 4 * 1024 * 1024) return file;
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, 2400 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", 0.88));
    return blob && blob.size < file.size ? blob : file;
  } catch {
    return file.size <= maxBytes ? file : Promise.reject(new UploadError("This photo is too large. Use one under 10 MB."));
  }
}

export async function uploadFile(
  kind: UploadKind,
  file: File,
  { onProgress, signal }: { onProgress?: (fraction: number) => void; signal?: AbortSignal } = {},
): Promise<string> {
  const rules = UPLOAD_KINDS[kind];
  if (!(rules.accept as readonly string[]).includes(file.type) && !/\.(heic|heif)$/i.test(file.name)) {
    throw new UploadError("Choose a photo (JPG, PNG, WebP or HEIC).");
  }

  const body = await shrinkIfNeeded(file, rules.maxBytes);
  if (body.size > rules.maxBytes) throw new UploadError("This photo is too large. Use one under 10 MB.");

  const signRes = await fetch("/api/uploads/sign", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ kind }),
    signal,
  }).catch(() => null);
  const signed = (await signRes?.json().catch(() => null)) as SignResponse | null;
  if (!signRes?.ok || !signed?.ok) {
    throw new UploadError(signed && !signed.ok ? signed.error : "Couldn't start the upload. Check your connection.");
  }

  const form = new FormData();
  for (const [k, v] of Object.entries(signed.fields)) form.append(k, v);
  form.append("file", body, file.name);

  return new Promise<string>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", signed.url);
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress?.(e.loaded / e.total);
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        onProgress?.(1);
        resolve(signed.publicId);
      } else {
        reject(new UploadError("Upload failed. Try another photo."));
      }
    };
    xhr.onerror = () => reject(new UploadError("Upload failed. Check your connection and try again."));
    xhr.onabort = () => reject(new DOMException("Upload cancelled", "AbortError"));
    signal?.addEventListener("abort", () => xhr.abort(), { once: true });
    xhr.send(form);
  });
}
