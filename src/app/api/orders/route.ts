import { createHash } from "node:crypto";
import { serverEnv } from "@/lib/env.server";
import { assetExists } from "@/lib/storage/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { submitOrderSchema } from "@/lib/validation/order";

// POST /api/orders — the only public write path.
// 1. size + origin checks  2. Zod validation (same schema as the form)  3. honeypot
// 4. submit_order(): atomic, idempotent, rate-limited, called with the server-only secret key.

const MAX_BODY_BYTES = 64 * 1024; // 100 members fit in ~25 KB

function json(status: number, body: Record<string, unknown>) {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

function clientIp(request: Request) {
  // On Vercel, x-forwarded-for is set by the platform; the first entry is the client.
  const fwd = request.headers.get("x-forwarded-for");
  return fwd?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown";
}

function sameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return true; // non-browser clients; still validated and rate-limited
  try {
    return new URL(origin).host === request.headers.get("host");
  } catch {
    return false;
  }
}

export async function POST(request: Request) {
  if (!sameOrigin(request)) return json(403, { ok: false, error: "Not allowed." });

  const type = request.headers.get("content-type") ?? "";
  if (!type.includes("application/json")) return json(415, { ok: false, error: "Send the order as JSON." });

  const declared = Number(request.headers.get("content-length") ?? 0);
  if (declared > MAX_BODY_BYTES) return json(413, { ok: false, error: "This order is too large." });

  let raw: string;
  try {
    raw = await request.text();
  } catch {
    return json(400, { ok: false, error: "Could not read the order." });
  }
  if (Buffer.byteLength(raw) > MAX_BODY_BYTES) return json(413, { ok: false, error: "This order is too large." });

  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return json(400, { ok: false, error: "Could not read the order." });
  }

  const parsed = submitOrderSchema.safeParse(body);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    // A filled honeypot means a bot: pretend nothing is wrong, store nothing.
    if (issue?.path[0] === "website") return json(200, { ok: true, order_number: "SK-0000-0000" });
    return json(400, { ok: false, error: issue?.message ?? "Please check the order details." });
  }

  const { website: _honeypot, ...order } = parsed.data;
  void _honeypot;
  const ipHash = createHash("sha256").update(`${serverEnv().IP_HASH_SALT}:${clientIp(request)}`).digest("hex");

  // Design photos: only accept ids we issued AND that were really uploaded.
  const ids = [order.design_front, order.design_back].filter((id): id is string => !!id);
  const checks = await Promise.all(ids.map((id) => assetExists("design", id).catch(() => null)));
  if (checks.includes(null)) return json(503, { ok: false, error: "We couldn't check your design photos. Please try again." });
  if (checks.includes(false)) return json(400, { ok: false, error: "A design photo didn't finish uploading. Please upload it again." });

  const { data, error } = await createAdminClient().rpc("submit_order", {
    payload: {
      ...order,
      description: order.description ?? null,
      design_front: order.design_front ?? null,
      design_back: order.design_back ?? null,
      members: order.members.map((m) => ({ ...m, description: m.description ?? null })),
    },
    ip_hash: ipHash,
  });

  if (error) {
    if (error.message.includes("rate_limited")) {
      return json(429, { ok: false, error: "Too many orders from this network. Please wait 10 minutes and try again." });
    }
    if (error.message.includes("member_limit") || error.message.includes("invalid_payload") || error.code === "23514" || error.code === "22P02") {
      return json(400, { ok: false, error: "Please check the order details and try again." });
    }
    console.error("submit_order failed", { code: error.code }); // no personal data in logs
    return json(500, { ok: false, error: "We couldn't save your order. Please try again." });
  }

  const row = data?.[0];
  if (!row) return json(500, { ok: false, error: "We couldn't save your order. Please try again." });

  return json(row.created ? 201 : 200, { ok: true, order_number: row.order_number });
}
