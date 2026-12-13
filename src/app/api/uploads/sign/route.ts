import { createHash } from "node:crypto";
import { z } from "zod";
import { serverEnv } from "@/lib/env.server";
import { signUpload } from "@/lib/storage/server";
import { UPLOAD_KINDS, type UploadKind } from "@/lib/storage/shared";

// POST /api/uploads/sign { kind } → signed Cloudinary upload params.
// The server picks the file id, folder, formats and size cap; the browser can't change them.

const bodySchema = z.object({ kind: z.enum(Object.keys(UPLOAD_KINDS) as [UploadKind, ...UploadKind[]]) }).strict();

// Best-effort limit per IP per server instance (an order needs 2 uploads; allow retries).
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 30;
const hits = new Map<string, number[]>();

function limited(key: string) {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > MAX_PER_WINDOW;
}

function json(status: number, body: Record<string, unknown>) {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  let sameOrigin = false;
  try {
    sameOrigin = new URL(request.headers.get("origin") ?? "").host === request.headers.get("host");
  } catch {}
  if (!sameOrigin) {
    return json(403, { ok: false, error: "Not allowed." });
  }

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown";
  const key = createHash("sha256").update(`${serverEnv().IP_HASH_SALT}:${ip}`).digest("hex");
  if (limited(key)) return json(429, { ok: false, error: "Too many uploads. Please wait a few minutes." });

  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return json(400, { ok: false, error: "Unknown upload type." });

  try {
    return json(200, { ok: true, ...signUpload(parsed.data.kind) });
  } catch {
    console.error("upload signing is not configured");
    return json(503, { ok: false, error: "Photo upload isn't available right now." });
  }
}
