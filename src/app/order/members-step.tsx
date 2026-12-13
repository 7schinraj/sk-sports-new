"use client";

import { AlertTriangle, ArrowRight, Check, ClipboardList, Pencil, Plus, Shirt, Users } from "lucide-react";
import { useMemo, useRef, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { StickyActionBar } from "@/components/layout/app-bar";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, Notice } from "@/components/ui/card";
import { ChipGroup } from "@/components/ui/chip-group";
import { TextAreaField, TextField } from "@/components/ui/field";
import { LIMITS, SIZES, SLEEVES, SLEEVE_LABEL, type Size, type Sleeve } from "@/lib/constants";
import { duplicateNumbers, sizeCounts } from "@/lib/order-summary";
import { cn, formatPhone } from "@/lib/utils";
import { fieldErrors, memberSchema } from "@/lib/validation/order";
import { newId, type Draft, type DraftMember } from "./draft";
import { MemberRow } from "./member-row";

const SIZE_OPTIONS = SIZES.map((s) => ({ value: s, label: s }));
const SLEEVE_OPTIONS = SLEEVES.map((s) => ({ value: s, label: SLEEVE_LABEL[s] }));

type FormState = {
  name: string;
  jersey_number: string;
  size: Size | undefined;
  sleeve: Sleeve | undefined;
  description: string;
};

export function MembersStep({
  draft,
  update,
  onEditTeam,
  onReview,
}: {
  draft: Draft;
  update: (fn: (d: Draft) => Draft) => void;
  onEditTeam: () => void;
  onReview: () => void;
}) {
  const blank = (): FormState => ({
    name: "",
    jersey_number: "",
    size: draft.lastSize,
    sleeve: draft.lastSleeve,
    description: "",
  });

  const [form, setForm] = useState<FormState>(blank);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showNote, setShowNote] = useState(false);
  const [lastSaved, setLastSaved] = useState<{ id: string; label: string } | null>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const formCardRef = useRef<HTMLDivElement>(null);

  const members = draft.members;
  const count = members.length;
  const full = count >= LIMITS.maxMembers && !editingId;
  const dupes = useMemo(() => duplicateNumbers(members), [members]);
  const sizes = useMemo(() => sizeCounts(members), [members]);

  const editingIndex = editingId ? members.findIndex((m) => m.id === editingId) : -1;
  const numberTakenBy = form.jersey_number.trim()
    ? members.find((m) => m.id !== editingId && m.jersey_number === form.jersey_number.trim())
    : undefined;
  const dirty = !!(form.name.trim() || form.jersey_number.trim() || form.description.trim());

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    if (errors[key])
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
  };

  const resetForm = (keepChoices = true) => {
    setForm(keepChoices ? { ...blank(), size: form.size, sleeve: form.sleeve } : blank());
    setErrors({});
    setShowNote(false);
    setEditingId(null);
  };

  const save = (e: FormEvent) => {
    e.preventDefault();
    const r = memberSchema.safeParse(form);
    if (!r.success) {
      const errs = fieldErrors(r.error);
      setErrors(errs);
      const first = Object.keys(errs)[0];
      if (first === "name") nameRef.current?.focus();
      else document.getElementById(`member-${first}`)?.focus();
      return;
    }
    const data = r.data;
    const saved: DraftMember = {
      id: editingId ?? newId(),
      name: data.name,
      jersey_number: data.jersey_number,
      size: data.size,
      sleeve: data.sleeve,
      description: data.description ?? "",
    };

    update((d) => ({
      ...d,
      lastSize: data.size,
      lastSleeve: data.sleeve,
      members: editingId ? d.members.map((m) => (m.id === editingId ? saved : m)) : [...d.members, saved],
    }));

    setLastSaved({ id: saved.id, label: `${editingId ? "Updated" : "Saved"} #${saved.jersey_number} ${saved.name}` });
    // Keep size and sleeve for the next person — teams often share them.
    setForm({ name: "", jersey_number: "", size: data.size, sleeve: data.sleeve, description: "" });
    setErrors({});
    setShowNote(false);
    setEditingId(null);
    nameRef.current?.focus();
  };

  const startEdit = (m: DraftMember) => {
    setEditingId(m.id);
    setForm({ name: m.name, jersey_number: m.jersey_number, size: m.size, sleeve: m.sleeve, description: m.description });
    setShowNote(!!m.description);
    setErrors({});
    formCardRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    setTimeout(() => nameRef.current?.focus({ preventScroll: true }), 300);
  };

  const remove = (m: DraftMember) => {
    const index = members.findIndex((x) => x.id === m.id);
    update((d) => ({ ...d, members: d.members.filter((x) => x.id !== m.id) }));
    if (editingId === m.id) resetForm();
    toast(`${m.name} removed`, {
      action: {
        label: "Undo",
        onClick: () =>
          update((d) => {
            if (d.members.some((x) => x.id === m.id) || d.members.length >= LIMITS.maxMembers) return d;
            const next = [...d.members];
            next.splice(Math.min(index, next.length), 0, m);
            return { ...d, members: next };
          }),
      },
    });
  };

  const review = () => {
    if (dirty) {
      toast.warning("Save or clear the member you're typing first.");
      nameRef.current?.focus();
      return;
    }
    onReview();
  };

  return (
    <>
      {/* Team summary */}
      <div className="flex items-center justify-between gap-3 rounded-sheet border border-border bg-surface px-4 py-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-pill bg-primary-50 text-primary-700">
            <Users className="size-4" aria-hidden />
          </span>
          <div className="min-w-0">
            <p className="truncate text-body font-semibold">{draft.team.team_name}</p>
            <p className="truncate text-caption text-text-muted">
              {draft.team.contact_name} · <span className="tabular-nums">{formatPhone(draft.team.mobile)}</span>
            </p>
          </div>
        </div>
        <Button variant="link" onClick={onEditTeam} className="shrink-0">
          Edit
        </Button>
      </div>

      {/* Member form */}
      <div ref={formCardRef} className="scroll-mt-[calc(var(--app-bar-h)+16px)]">
        {full ? (
          <Notice>You&apos;ve added {LIMITS.maxMembers} members, the most one order can have. Review and submit, or remove someone to add another.</Notice>
        ) : (
          <form onSubmit={save} noValidate>
            <Card className={cn(editingId && "border-primary-300 ring-1 ring-primary-200")}>
              <CardHeader
                icon={editingId ? <Pencil /> : <Shirt />}
                title={editingId ? `Edit member ${editingIndex + 1}` : `Add member ${count + 1}`}
                subtitle={editingId ? "Change the details and tap Update member." : "Fill in one person, then tap Save member."}
              />
              <div className="space-y-4">
                <div className="grid grid-cols-[minmax(0,1fr)_104px] gap-3">
                  <TextField
                    ref={nameRef}
                    id="member-name"
                    label="Name"
                    required
                    autoCapitalize="words"
                    autoComplete="off"
                    enterKeyHint="next"
                    maxLength={LIMITS.memberName.max}
                    placeholder="Name on jersey"
                    value={form.name}
                    onChange={(e) => set("name", e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        document.getElementById("member-jersey_number")?.focus();
                      }
                    }}
                    error={errors.name}
                  />
                  <TextField
                    id="member-jersey_number"
                    label="Number"
                    required
                    inputMode="numeric"
                    pattern="[0-9]*"
                    autoComplete="off"
                    enterKeyHint="done"
                    maxLength={3}
                    placeholder="10"
                    className="[&_input]:text-center [&_input]:font-semibold [&_input]:tabular-nums"
                    value={form.jersey_number}
                    onChange={(e) => set("jersey_number", e.target.value.replace(/\D/g, ""))}
                    error={errors.jersey_number}
                  />
                </div>
                {numberTakenBy && !errors.jersey_number && (
                  <p className="-mt-2 flex items-center gap-1 pl-1 text-caption font-medium text-amber-800" role="status">
                    <AlertTriangle className="size-3.5" aria-hidden />
                    Number {form.jersey_number} is already used by {numberTakenBy.name}. You can still save it.
                  </p>
                )}

                <div id="member-size" tabIndex={-1} className="outline-none">
                  <ChipGroup
                    label="Size"
                    required
                    name="member-size"
                    options={SIZE_OPTIONS}
                    value={form.size}
                    onChange={(v) => set("size", v)}
                    error={errors.size}
                  />
                </div>
                <div id="member-sleeve" tabIndex={-1} className="outline-none">
                  <ChipGroup
                    label="Sleeve type"
                    required
                    name="member-sleeve"
                    options={SLEEVE_OPTIONS}
                    value={form.sleeve}
                    onChange={(v) => set("sleeve", v)}
                    error={errors.sleeve}
                  />
                </div>

                {showNote ? (
                  <TextAreaField
                    id="member-description"
                    label="Description"
                    optional
                    rows={2}
                    maxLength={LIMITS.memberDescription}
                    placeholder="e.g. Captain, goalkeeper, extra-long fit"
                    value={form.description}
                    onChange={(e) => set("description", e.target.value)}
                    error={errors.description}
                  />
                ) : (
                  <Button variant="link" onClick={() => setShowNote(true)} className="text-footnote">
                    <Plus /> Add a description (optional)
                  </Button>
                )}

                {editingId ? (
                  <div className="grid grid-cols-2 gap-3">
                    <Button variant="secondary" size="lg" onClick={() => resetForm(false)}>
                      Cancel
                    </Button>
                    <Button type="submit" size="lg">
                      <Check /> Update member
                    </Button>
                  </div>
                ) : (
                  <Button type="submit" size="lg" block>
                    <Plus /> Save member
                  </Button>
                )}

                <p aria-live="polite" className="min-h-[18px] text-center text-caption font-medium text-emerald-700">
                  {lastSaved && (
                    <span className="inline-flex items-center gap-1">
                      <Check className="size-3.5" aria-hidden /> {lastSaved.label}
                    </span>
                  )}
                </p>
              </div>
            </Card>
          </form>
        )}
      </div>

      {/* Saved members */}
      <section aria-labelledby="saved-title" className="overflow-hidden rounded-sheet border border-border bg-surface shadow-sm">
        <div className="space-y-2 border-b border-border px-4 py-3.5">
          <div className="flex items-center justify-between gap-3">
            <h2 id="saved-title" className="text-body font-bold tracking-tight">
              Saved members
            </h2>
            <span className="text-caption font-medium text-text-muted tabular-nums">
              {count} / {LIMITS.maxMembers}
            </span>
          </div>
          {sizes.length > 0 && (
            <div className="no-scrollbar -mx-4 flex gap-1.5 overflow-x-auto px-4" aria-label="Members per size">
              {sizes.map(({ size, count: c }) => (
                <span
                  key={size}
                  className="shrink-0 rounded-pill bg-surface-alt px-2.5 py-1 text-caption font-medium text-text-muted tabular-nums"
                >
                  <span className="font-semibold text-text">{size}</span> {c}
                </span>
              ))}
            </div>
          )}
          {dupes.size > 0 && (
            <p className="flex items-center gap-1 text-caption font-medium text-amber-800">
              <AlertTriangle className="size-3.5" aria-hidden />
              Duplicate numbers: {[...dupes].join(", ")}
            </p>
          )}
        </div>

        {count === 0 ? (
          <div className="flex flex-col items-center px-6 py-10 text-center">
            <span className="mb-3 flex size-12 items-center justify-center rounded-pill bg-surface-alt text-text-muted">
              <ClipboardList className="size-5" aria-hidden />
            </span>
            <p className="text-body font-semibold">No members yet</p>
            <p className="mt-1 text-footnote text-text-muted">Each member you save appears here.</p>
          </div>
        ) : (
          <ul className="divide-y divide-border">
            {members.map((m, i) => (
              <MemberRow
                key={m.id}
                member={m}
                index={i}
                duplicate={dupes.has(m.jersey_number)}
                editing={m.id === editingId}
                flash={m.id === lastSaved?.id}
                onEdit={() => startEdit(m)}
                onDelete={() => remove(m)}
              />
            ))}
          </ul>
        )}
      </section>

      <StickyActionBar>
        <div className="shrink-0">
          <p className="text-micro font-semibold text-text-muted">Members</p>
          <p className="text-bar-value leading-tight font-bold tabular-nums">
            {count}
            <span className="text-footnote font-medium text-text-muted"> / {LIMITS.maxMembers}</span>
          </p>
        </div>
        <Button variant="outline" size="lg" className="flex-1 sm:max-w-xs" disabled={count === 0} onClick={review}>
          Review order
          <ArrowRight />
        </Button>
      </StickyActionBar>
    </>
  );
}
