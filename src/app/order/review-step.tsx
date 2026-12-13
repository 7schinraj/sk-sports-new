"use client";

import { AlertTriangle, Send, Users } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { StickyActionBar } from "@/components/layout/app-bar";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, Notice } from "@/components/ui/card";
import { DesignPhotos } from "@/components/order/design-photos";
import { Sheet } from "@/components/ui/sheet";
import { SLEEVE_LABEL } from "@/lib/constants";
import { duplicateNumbers, sizeCounts, sleeveCounts } from "@/lib/order-summary";
import { formatPhone } from "@/lib/utils";
import type { SubmitOrderInput } from "@/lib/validation/order";
import type { Draft, Submitted } from "./draft";
import { MemberRow } from "./member-row";

type ApiResult = { ok: true; order_number: string } | { ok: false; error: string };

export function ReviewStep({
  draft,
  onEditTeam,
  onEditMembers,
  onSubmitted,
}: {
  draft: Draft;
  onEditTeam: () => void;
  onEditMembers: () => void;
  onSubmitted: (s: Submitted) => void;
}) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [honeypot, setHoneypot] = useState("");
  const inFlight = useRef(false); // set synchronously, so a fast double tap sends one request

  const { team, members } = draft;
  const dupes = useMemo(() => duplicateNumbers(members), [members]);
  const sizes = useMemo(() => sizeCounts(members), [members]);
  const sleeves = useMemo(() => sleeveCounts(members), [members]);

  const submit = async () => {
    if (inFlight.current) return;
    inFlight.current = true;
    setSending(true);
    setError(null);

    const body: SubmitOrderInput = {
      idempotency_key: draft.idempotencyKey,
      team_name: team.team_name,
      contact_name: team.contact_name,
      mobile: team.mobile,
      description: team.description || undefined,
      design_front: team.design_front || undefined,
      design_back: team.design_back || undefined,
      members: members.map((m) => ({
        name: m.name,
        jersey_number: m.jersey_number,
        size: m.size,
        sleeve: m.sleeve,
        description: m.description || undefined,
      })),
      ...(honeypot ? { website: honeypot } : {}),
    };

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = (await res.json().catch(() => null)) as ApiResult | null;
      if (!res.ok || !data?.ok) {
        setError(data && !data.ok ? data.error : "Something went wrong. Please try again.");
        return;
      }
      onSubmitted({
        orderNumber: data.order_number,
        teamName: team.team_name,
        memberCount: members.length,
        at: new Date().toISOString(),
      });
    } catch {
      // Same idempotency key on retry, so a lost response can't create a second order.
      setError("No internet connection. Check your network and try again — your order is saved on this phone.");
    } finally {
      inFlight.current = false;
      setSending(false);
    }
  };

  return (
    <>
      <Card>
        <CardHeader
          icon={<Users />}
          title="Team details"
          action={
            <Button variant="link" onClick={onEditTeam}>
              Edit
            </Button>
          }
        />
        <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-2 text-body">
          <dt className="text-text-muted">Team</dt>
          <dd className="font-semibold break-words">{team.team_name}</dd>
          <dt className="text-text-muted">Contact</dt>
          <dd className="break-words">{team.contact_name}</dd>
          <dt className="text-text-muted">Mobile</dt>
          <dd className="tabular-nums">{formatPhone(team.mobile)}</dd>
          {team.description && (
            <>
              <dt className="text-text-muted">Notes</dt>
              <dd className="whitespace-pre-line break-words text-text-muted">{team.description}</dd>
            </>
          )}
        </dl>
        {(team.design_front || team.design_back) && (
          <div className="space-y-2 border-t border-border pt-3">
            <p className="text-footnote font-semibold text-text-muted">T-shirt design</p>
            <DesignPhotos front={team.design_front} back={team.design_back} size={300} />
          </div>
        )}
      </Card>

      <Card>
        <div className="flex items-baseline justify-between">
          <h2 className="text-body font-bold tracking-tight">Order summary</h2>
          <p className="text-footnote text-text-muted">
            <span className="text-bar-value font-bold text-text tabular-nums">{members.length}</span> members
          </p>
        </div>
        <div>
          <p className="mb-1.5 text-caption font-medium text-text-muted">By size</p>
          <div className="flex flex-wrap gap-1.5">
            {sizes.map(({ size, count }) => (
              <span key={size} className="rounded-pill border border-border px-3 py-1 text-footnote tabular-nums">
                <span className="font-bold">{size}</span> <span className="text-text-muted">× {count}</span>
              </span>
            ))}
          </div>
        </div>
        <div>
          <p className="mb-1.5 text-caption font-medium text-text-muted">By sleeve</p>
          <div className="flex flex-wrap gap-1.5">
            {sleeves.map(({ sleeve, count }) => (
              <span key={sleeve} className="rounded-pill border border-border px-3 py-1 text-footnote tabular-nums">
                <span className="font-bold">{SLEEVE_LABEL[sleeve]}</span> <span className="text-text-muted">× {count}</span>
              </span>
            ))}
          </div>
        </div>
      </Card>

      {dupes.size > 0 && (
        <div className="flex items-start gap-2 rounded-sheet border border-amber-200 bg-amber-50 p-3 text-footnote text-amber-800">
          <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden />
          <p>
            Some members share a jersey number ({[...dupes].join(", ")}). If that&apos;s a mistake,{" "}
            <button type="button" onClick={onEditMembers} className="font-semibold underline">
              edit members
            </button>
            .
          </p>
        </div>
      )}

      <section className="overflow-hidden rounded-sheet border border-border bg-surface shadow-sm" aria-labelledby="review-members">
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <h2 id="review-members" className="text-body font-bold tracking-tight">
            Members
          </h2>
          <Button variant="link" onClick={onEditMembers}>
            Edit members
          </Button>
        </div>
        <ul className="divide-y divide-border">
          {members.map((m, i) => (
            <MemberRow key={m.id} member={m} index={i} duplicate={dupes.has(m.jersey_number)} />
          ))}
        </ul>
      </section>

      {/* Honeypot: hidden from people, bots fill it in. */}
      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Website
          <input tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />
        </label>
      </div>

      <StickyActionBar>
        <p className="hidden text-footnote text-text-muted sm:block">Step 3 of 3</p>
        <Button size="lg" className="flex-1 sm:max-w-xs" onClick={() => setConfirmOpen(true)}>
          <Send /> Submit order
        </Button>
      </StickyActionBar>

      <Sheet
        open={confirmOpen}
        onOpenChange={(o) => !sending && setConfirmOpen(o)}
        dismissible={!sending}
        title="Submit this order?"
        description={`${team.team_name} · ${members.length} ${members.length === 1 ? "member" : "members"}`}
        footer={
          <div className="flex flex-col-reverse gap-2 sm:flex-row">
            <Button variant="secondary" size="lg" className="sm:flex-1" disabled={sending} onClick={() => setConfirmOpen(false)}>
              Go back
            </Button>
            <Button size="lg" className="sm:flex-1" loading={sending} loadingText="Submitting…" onClick={submit}>
              Yes, submit order
            </Button>
          </div>
        }
      >
        <p className="text-body text-text-muted">
          After you submit, SK SPORTS gets your full list. To change anything later, contact us with your order number.
        </p>
        <div className="flex flex-wrap gap-1.5">
          {sizes.map(({ size, count }) => (
            <span key={size} className="rounded-pill bg-surface-alt px-2.5 py-1 text-caption tabular-nums">
              <span className="font-semibold">{size}</span> × {count}
            </span>
          ))}
        </div>
        {dupes.size > 0 && (
          <p className="text-caption font-medium text-amber-800">Duplicate numbers: {[...dupes].join(", ")}</p>
        )}
        {error && <Notice tone="error">{error}</Notice>}
      </Sheet>
    </>
  );
}
