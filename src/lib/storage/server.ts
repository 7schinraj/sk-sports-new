import "server-only";
import { createHash, randomUUID } from "node:crypto";
import { cloudinaryEnv } from "@/lib/env.server";
import { UPLOAD_KINDS, isStorageId, type UploadKind } from "./shared";

// Server-side storage (Cloudinary). The API secret is used only here.
//
// Upload flow (the file never passes through our server):
//   1. Browser asks POST /api/uploads/sign  → we choose the public_id and sign the params.
//   2. Browser uploads straight to Cloudinary with that signature.
//   3. Browser sends only the public_id with the order; we check it exists before saving.

/** Cloudinary signature: SHA-1 of the sorted params + secret. */
function sign(params: Record<string, string | number>, secret: string) {
  const toSign = Object.keys(params)
    .sort()
    .map((k) => `${k}=${params[k]}`)
    .join("&");
  return createHash("sha1").update(toSign + secret).digest("hex");
}

export type SignedUpload = {
  url: string;
  fields: Record<string, string>;
  publicId: string;
  maxBytes: number;
};

/** Signed, single-use upload parameters for one file of `kind`. */
export function signUpload(kind: UploadKind): SignedUpload {
  const env = cloudinaryEnv();
  const rules = UPLOAD_KINDS[kind];
  const publicId = `${rules.folder}/${randomUUID()}`;
  const params = {
    allowed_formats: rules.formats,
    overwrite: "false",
    public_id: publicId,
    timestamp: Math.floor(Date.now() / 1000), // Cloudinary rejects signatures older than 1 hour
    transformation: rules.incoming,
  };
  const signature = sign(params, env.CLOUDINARY_API_SECRET);
  return {
    url: `https://api.cloudinary.com/v1_1/${env.CLOUDINARY_CLOUD_NAME}/image/upload`,
    fields: { ...Object.fromEntries(Object.entries(params).map(([k, v]) => [k, String(v)])), api_key: env.CLOUDINARY_API_KEY, signature },
    publicId,
    maxBytes: rules.maxBytes,
  };
}

function adminAuth() {
  const env = cloudinaryEnv();
  return {
    base: `https://api.cloudinary.com/v1_1/${env.CLOUDINARY_CLOUD_NAME}`,
    header: `Basic ${Buffer.from(`${env.CLOUDINARY_API_KEY}:${env.CLOUDINARY_API_SECRET}`).toString("base64")}`,
  };
}

/** True when `publicId` is one of ours AND the file was really uploaded. */
export async function assetExists(kind: UploadKind, publicId: string) {
  if (!isStorageId(kind, publicId)) return false;
  const { base, header } = adminAuth();
  const res = await fetch(`${base}/resources/image/upload/${publicId}`, {
    headers: { Authorization: header },
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });
  return res.ok;
}

/** Delete a stored file. Safe to call for an id that no longer exists. */
export async function deleteAsset(kind: UploadKind, publicId: string) {
  if (!isStorageId(kind, publicId)) return false;
  const env = cloudinaryEnv();
  const params = { public_id: publicId, invalidate: "true", timestamp: Math.floor(Date.now() / 1000) };
  const body = new URLSearchParams({
    ...Object.fromEntries(Object.entries(params).map(([k, v]) => [k, String(v)])),
    api_key: env.CLOUDINARY_API_KEY,
    signature: sign(params, env.CLOUDINARY_API_SECRET),
  });
  const res = await fetch(`https://api.cloudinary.com/v1_1/${env.CLOUDINARY_CLOUD_NAME}/image/destroy`, {
    method: "POST",
    body,
    signal: AbortSignal.timeout(8000),
  });
  return res.ok;
}
