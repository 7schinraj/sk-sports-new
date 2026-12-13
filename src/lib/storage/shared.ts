// Storage helpers that are safe in the browser AND on the server. No secrets here.
//
// Every stored file is identified by its Cloudinary public_id, e.g.
//   "sk-sports/designs/3f1c…-uuid"
// The database stores only that id; URLs are built on the fly with size/format options.

import { publicEnv } from "@/lib/env";

/** Kinds of upload the app accepts. Each gets its own folder and rules. */
export const UPLOAD_KINDS = {
  design: {
    folder: "sk-sports/designs",
    maxBytes: 10 * 1024 * 1024, // Cloudinary free plan limit per image
    accept: ["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"],
    formats: "jpg,jpeg,png,webp,heic,heif",
    /** Applied by Cloudinary on upload: keep at most 2400px on the long side. */
    incoming: "c_limit,w_2400,h_2400",
  },
} as const;

export type UploadKind = keyof typeof UPLOAD_KINDS;

const UUID = "[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}";

/** Does this look like an id we issued for `kind`? (Format check only.) */
export function isStorageId(kind: UploadKind, id: string) {
  return new RegExp(`^${UPLOAD_KINDS[kind].folder}/${UUID}$`).test(id);
}

export const storageIdPattern = (kind: UploadKind) => new RegExp(`^${UPLOAD_KINDS[kind].folder}/${UUID}$`);

export type ImageOptions = {
  width?: number;
  height?: number;
  /** fit: whole image inside the box (default). fill: crop to fill the box. */
  fit?: "fit" | "fill";
};

/** Delivery URL with automatic format (WebP/AVIF) and quality. */
export function imageUrl(publicId: string, { width, height, fit = "fit" }: ImageOptions = {}) {
  const cloud = publicEnv.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  if (!cloud) return "";
  const t = ["f_auto", "q_auto", fit === "fill" ? "c_fill,g_auto" : "c_limit"];
  if (width) t.push(`w_${width}`);
  if (height) t.push(`h_${height}`);
  // dpr_auto is not honoured on img src; ask for 2x and let the browser scale down.
  if (width || height) t.push("dpr_2.0");
  return `https://res.cloudinary.com/${cloud}/image/upload/${t.join(",")}/${publicId}`;
}

/** Original file (for "open full size"). */
export function originalUrl(publicId: string) {
  const cloud = publicEnv.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  return cloud ? `https://res.cloudinary.com/${cloud}/image/upload/${publicId}` : "";
}

export const storageEnabled = () => Boolean(publicEnv.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME);
