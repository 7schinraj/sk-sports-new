"use client";

import { Trash2 } from "lucide-react";
import { useEffect, useRef, useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ChipGroup } from "@/components/ui/chip-group";
import { TextAreaField, TextField } from "@/components/ui/field";
import { Sheet } from "@/components/ui/sheet";
import { LIMITS, SIZES, SLEEVE_LABEL, SLEEVES, type Size, type Sleeve } from "@/lib/constants";
import type { OrderPlayerRow } from "@/lib/database.types";
import { deleteMember, saveMember } from "./actions";

const SIZE_OPTIONS = SIZES.map((s) => ({ value: s, label: s }));
const SLEEVE_OPTIONS = SLEEVES.map((s) => ({ value: s, label: SLEEVE_LABEL[s] }));

type Form = { name: string; jersey_number: string; size?: Size; sleeve?: Sleeve; description: string };

const toForm = (m?: OrderPlayerRow | null, last?: { size?: Size; sleeve?: Sleeve }): Form => ({
  name: m?.name ?? "",
  jersey_number: m?.jersey_number ?? "",
  size: m?.size ?? last?.size,
  sleeve: m?.sleeve ?? last?.sleeve,
  description: m?.description ?? "",
});

/** Add or edit one member. `member` null = add. */
export function MemberSheet({
  orderId,
  open,
  member,
  usedNumbers,
  onClose,
}: {
  orderId: string;
  open: boolean;
  member: OrderPlayerRow | null;
  usedNumbers: Map<string, string>; // number → member id
  onClose: () => void;
}) {
  const [form, setForm] = useState<Form>(() => toForm(member));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [pending, start] = useTransition();
  const [last, setLast] = useState<{ size?: Size; sleeve?: Sleeve }>({});
  const nameRef = useRef<HTMLInputElement>(null);

  // Fresh form each time the sheet opens.
  const [openedFor, setOpenedFor] = useState<string | null>(null);
  const key = open ? (member?.id ?? "new") : null;
  if (key !== openedFor) {
    setOpenedFor(key);
    if (key) {
      setForm(toForm(member, last));
      setErrors({});
      setConfirmDelete(false);
    }
  }
  useEffect(() => {
    if (open) setTimeout(() => nameRef.current?.focus(), 50);
  }, [open, member]);

  const dupeOf = usedNumbers.get(form.jersey_number.trim());
  const duplicate = !!form.jersey_number.trim() && !!dupeOf && dupeOf !== member?.id;

  const save = (addAnother: boolean) =>
    start(async () => {
      const r = await saveMember(orderId, member?.id ?? null, form);
      if (!r.ok) {
        setErrors(r.fields ?? {});
        toast.error(r.error);
        return;
      }
      const keep = { size: form.size, sleeve: form.sleeve };
      setLast(keep);
      toast.success(member ? "Member updated" : `${form.name.trim()} added`);
      if (addAnother) {
        setForm(toForm(null, keep));
        setErrors({});
        nameRef.current?.focus();
      } else onClose();
    });

  const remove = () =>
    start(async () => {
      if (!member) return;
      const r = await deleteMember(orderId, member.id);
      if (!r.ok) return void toast.error(r.error);
      toast.success(`${member.name} removed`);
      onClose();
    });

  const set = <K extends keyof Form>(k: K, v: Form[K]) => setForm((f) => ({ ...f, [k]: v }));

  return (
    <Sheet
      open={open}
      onOpenChange={(o) => !o && onClose()}
      dismissible={!pending}
      title={member ? "Edit member" : "Add member"}
      description={member ? `${member.name} · #${member.jersey_number}` : "Changes are saved to the order straight away."}
      footer={
        confirmDelete ? (
          <div className="space-y-2">
            <p className="text-footnote text-text">
              Remove <span className="font-semibold">{member?.name}</span> from this order?
            </p>
            <div className="flex gap-2">
              <Button variant="secondary" block onClick={() => setConfirmDelete(false)} disabled={pending}>
                Keep
              </Button>
              <Button variant="destructive" block onClick={remove} loading={pending} loadingText="Removing…">
                Remove
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap gap-2">
            {member ? (
              <Button variant="ghost" className="text-danger" onClick={() => setConfirmDelete(true)} disabled={pending}>
                <Trash2 /> Remove
              </Button>
            ) : (
              <Button variant="secondary" className="flex-1" onClick={() => save(true)} disabled={pending}>
                Save &amp; add another
              </Button>
            )}
            <Button className="flex-1" onClick={() => save(false)} loading={pending} loadingText="Saving…">
              {member ? "Save changes" : "Save member"}
            </Button>
          </div>
        )
      }
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          save(!member);
        }}
        className="space-y-4"
        noValidate
      >
        <div className="grid grid-cols-[minmax(0,1fr)_110px] gap-3">
          <TextField
            ref={nameRef}
            label="Name"
            required
            autoCapitalize="words"
            maxLength={LIMITS.memberName.max}
            value={form.name}
            onChange={(e) => set("name", e.target.value)}
            error={errors.name}
          />
          <TextField
            label="Number"
            required
            inputMode="numeric"
            maxLength={3}
            value={form.jersey_number}
            onChange={(e) => set("jersey_number", e.target.value.replace(/\D/g, ""))}
            error={errors.jersey_number}
            className="tabular-nums"
          />
        </div>
        {duplicate && <p className="-mt-2 text-caption font-medium text-amber-800">Number {form.jersey_number} is already used in this order.</p>}
        <ChipGroup label="Size" required options={SIZE_OPTIONS} value={form.size} onChange={(v) => set("size", v)} error={errors.size} />
        <ChipGroup label="Sleeve" required options={SLEEVE_OPTIONS} value={form.sleeve} onChange={(v) => set("sleeve", v)} error={errors.sleeve} />
        <TextAreaField
          label="Description"
          optional
          rows={2}
          maxLength={LIMITS.memberDescription}
          value={form.description}
          onChange={(e) => set("description", e.target.value)}
          error={errors.description}
        />
        <button type="submit" hidden />
      </form>
    </Sheet>
  );
}
