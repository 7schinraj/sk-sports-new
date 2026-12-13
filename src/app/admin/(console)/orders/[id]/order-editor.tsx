"use client";

import {
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Download,
  Image as ImageIcon,
  Loader,
  MoreHorizontal,
  Pencil,
  Phone,
  Plus,
  Printer,
  Share2,
  Shirt,
  StickyNote,
  Trash2,
  XCircle,
} from "lucide-react";
import { useMemo, useState, useTransition, type ReactNode } from "react";
import { toast } from "sonner";
import { STATUS_LABEL, Tag } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ActionMenu, Select, type SelectOption } from "@/components/ui/dropdown";
import { TextAreaField, TextField } from "@/components/ui/field";
import { ImageUpload } from "@/components/ui/image-upload";
import { Sheet } from "@/components/ui/sheet";
import { LIMITS, ORDER_STATUSES, SIZES, SLEEVE_LABEL, type Size, type Sleeve } from "@/lib/constants";
import type { OrderPlayerRow, OrderRow, OrderStatus } from "@/lib/database.types";
import { formatDateTime } from "@/lib/format";
import { duplicateNumbers, groupBySleeve, sizeCounts, sizeSleeveMatrix } from "@/lib/order-summary";
import { imageUrl, originalUrl } from "@/lib/storage/shared";
import { cn, formatPhone } from "@/lib/utils";
import { deleteOrder, setDesign, updateStatus, updateTeam } from "./actions";
import { MemberSheet } from "./member-sheet";
import { useSharePdf } from "./share-pdf";

/* Status colours: 100 fill + 800 text + 200/300 border (Style Guide: Status pills) */
const STATUS_META: Record<OrderStatus, { icon: ReactNode; trigger: string; iconColor: string }> = {
  pending: { icon: <Clock />, trigger: "border-amber-200 bg-amber-100 text-amber-800 hover:border-amber-300", iconColor: "text-amber-600" },
  processing: { icon: <Loader />, trigger: "border-blue-200 bg-blue-100 text-blue-800 hover:border-blue-300", iconColor: "text-blue-600" },
  completed: { icon: <CheckCircle2 />, trigger: "border-emerald-200 bg-emerald-100 text-emerald-800 hover:border-emerald-300", iconColor: "text-emerald-600" },
  cancelled: { icon: <XCircle />, trigger: "border-red-200 bg-red-100 text-red-800 hover:border-red-300", iconColor: "text-red-600" },
};

export function OrderEditor({ order, members }: { order: OrderRow; members: OrderPlayerRow[] }) {
  const [teamOpen, setTeamOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [memberSheet, setMemberSheet] = useState<{ open: boolean; member: OrderPlayerRow | null }>({ open: false, member: null });

  const pdfHref = `/api/admin/orders/${order.id}/pdf`;
  const edited = new Date(order.updated_at).getTime() - new Date(order.created_at).getTime() > 60_000;
  const full = members.filter((m) => m.sleeve === "full").length;
  const sharePdf = useSharePdf(order, members.length);

  return (
    <div className="gap-6 space-y-4 lg:grid lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start lg:space-y-0">
      {/* Side column on desktop, top on phones */}
      <div className="space-y-3 lg:sticky lg:top-[calc(var(--admin-header-h)+24px)] lg:order-2">
        {/* Order header */}
        <section className="space-y-3 rounded-card border border-border bg-surface p-4 shadow-sm">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-caption font-bold text-primary-700 tabular-nums">{order.order_number}</p>
              <h2 className="text-title-sm leading-tight font-bold tracking-tight break-words">{order.team_name}</h2>
              <p className="mt-0.5 text-caption text-text-muted">
                {formatDateTime(order.created_at)}
                {edited && " · edited"}
              </p>
            </div>
            <ActionMenu
              label="Order actions"
              trigger={<MoreHorizontal />}
              items={[
                { label: "Edit team details", icon: <Pencil />, onSelect: () => setTeamOpen(true) },
                { label: "Share PDF", icon: <Share2 />, onSelect: () => void sharePdf.share() },
                { label: "Download PDF", icon: <Download />, onSelect: () => {}, href: `${pdfHref}?download=1` },
                { label: "Print", icon: <Printer />, onSelect: () => {}, href: pdfHref, newTab: true },
                "divider",
                { label: "Delete order", icon: <Trash2 />, onSelect: () => setDeleteOpen(true), danger: true },
              ]}
            />
          </div>

          <StatusSelect orderId={order.id} status={order.status} />

          <div className="grid grid-cols-3 gap-2 text-center">
            <Stat label="Jerseys" value={members.length} strong />
            <Stat label="Full hand" value={full} />
            <Stat label="Half hand" value={members.length - full} />
          </div>

          <div className="grid grid-cols-[1.3fr_1fr_1fr] gap-2">
            <button
              type="button"
              onClick={() => void sharePdf.share()}
              disabled={sharePdf.busy}
              aria-busy={sharePdf.busy}
              className="flex h-10 items-center justify-center gap-1.5 rounded-pill bg-primary text-footnote font-semibold text-on-primary shadow-sm transition-transform active:scale-95 disabled:opacity-80"
            >
              {sharePdf.busy ? <Loader className="size-4 animate-spin" aria-hidden /> : <Share2 className="size-4" aria-hidden />}
              {sharePdf.busy ? "Preparing…" : "Share"}
            </button>
            <a
              href={`${pdfHref}?download=1`}
              className="flex h-10 items-center justify-center gap-1.5 rounded-pill border border-border bg-white text-footnote font-semibold text-text active:scale-95"
            >
              <Download className="size-4" aria-hidden /> PDF
            </a>
            <a
              href={pdfHref}
              target="_blank"
              rel="noreferrer"
              className="flex h-10 items-center justify-center gap-1.5 rounded-pill border border-border bg-white text-footnote font-semibold text-text active:scale-95"
            >
              <Printer className="size-4" aria-hidden /> Print
            </a>
          </div>
        </section>

        {/* Contact */}
        <section className="rounded-card border border-border bg-surface p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-pill bg-primary-50 text-label font-bold text-primary-700">
              {order.contact_name.trim().charAt(0).toUpperCase()}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-label font-semibold">{order.contact_name}</p>
              <p className="text-footnote text-text-muted tabular-nums">{formatPhone(order.mobile)}</p>
            </div>
            <a
              href={`tel:+91${order.mobile}`}
              aria-label={`Call ${order.contact_name}`}
              className="flex size-10 items-center justify-center rounded-pill bg-emerald-50 text-emerald-700 active:scale-95"
            >
              <Phone className="size-[18px]" />
            </a>
            <button
              type="button"
              aria-label="Edit team details"
              onClick={() => setTeamOpen(true)}
              className="flex size-10 items-center justify-center rounded-pill text-text-muted hover:bg-surface-alt active:scale-95"
            >
              <Pencil className="size-4" />
            </button>
          </div>
          {order.description && (
            <p className="mt-3 flex gap-2 rounded-sheet bg-surface-alt p-3 text-footnote whitespace-pre-line text-text-muted">
              <StickyNote className="mt-0.5 size-3.5 shrink-0" aria-hidden />
              <span className="min-w-0 break-words">{order.description}</span>
            </p>
          )}
        </section>

        <SizeSummary members={members} />
        <DesignSection order={order} />
      </div>

      {/* Members */}
      <div className="lg:order-1">
        <MembersSection
          members={members}
          onAdd={() => setMemberSheet({ open: true, member: null })}
          onEdit={(m) => setMemberSheet({ open: true, member: m })}
        />
      </div>

      <TeamSheet order={order} open={teamOpen} onClose={() => setTeamOpen(false)} />
      <MemberSheet
        orderId={order.id}
        open={memberSheet.open}
        member={memberSheet.member}
        usedNumbers={new Map(members.map((m) => [m.jersey_number, m.id]))}
        onClose={() => setMemberSheet((s) => ({ ...s, open: false }))}
      />
      <DeleteOrderSheet order={order} count={members.length} open={deleteOpen} onClose={() => setDeleteOpen(false)} />
    </div>
  );
}

function Stat({ label, value, strong }: { label: string; value: number; strong?: boolean }) {
  return (
    <div className="rounded-sheet bg-surface-alt px-2 py-2">
      <p className={cn("text-bar-value leading-none font-bold tabular-nums", strong && "text-primary-700")}>{value}</p>
      <p className="mt-1 text-micro font-medium text-text-muted">{label}</p>
    </div>
  );
}

/* ---------------- Status dropdown ---------------- */

function StatusSelect({ orderId, status }: { orderId: string; status: OrderStatus }) {
  const [shown, setShown] = useState(status);
  const [prev, setPrev] = useState(status);
  if (status !== prev) {
    setPrev(status);
    setShown(status);
  }
  const [, start] = useTransition();

  const options: SelectOption<OrderStatus>[] = ORDER_STATUSES.map((s) => ({
    value: s,
    label: STATUS_LABEL[s],
    icon: <span className={STATUS_META[s].iconColor}>{STATUS_META[s].icon}</span>,
  }));

  return (
    <Select
      label="Order status"
      value={shown}
      options={options}
      onChange={(next) => {
        if (next === shown) return;
        setShown(next);
        start(async () => {
          const r = await updateStatus(orderId, next);
          if (!r.ok) {
            setShown(status);
            toast.error(r.error);
          } else toast.success(`Marked as ${STATUS_LABEL[next]}`);
        });
      }}
      renderValue={(o) => (
        <>
          <span className="[&_svg]:size-4">{STATUS_META[o.value].icon}</span>
          <span className="font-semibold">{o.label}</span>
        </>
      )}
      triggerClassName={cn("shadow-none", STATUS_META[shown].trigger)}
    />
  );
}

/* ---------------- Collapsible section ---------------- */

function Collapsible({ icon, title, preview, children, defaultOpen = false }: { icon: ReactNode; title: string; preview?: ReactNode; children: ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <section className="overflow-hidden rounded-card border border-border bg-surface shadow-sm">
      <button type="button" aria-expanded={open} onClick={() => setOpen((o) => !o)} className="flex w-full items-center gap-3 px-4 py-3.5 text-left">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-pill bg-primary-50 text-primary-600 [&_svg]:size-[18px]">{icon}</span>
        <span className="min-w-0 flex-1">
          <span className="block text-label font-semibold">{title}</span>
          {preview && <span className="block truncate text-caption text-text-muted">{preview}</span>}
        </span>
        <ChevronDown className={cn("size-4 shrink-0 text-text-muted transition-transform duration-200", open && "rotate-180")} aria-hidden />
      </button>
      {open && <div className="border-t border-border p-4">{children}</div>}
    </section>
  );
}

function SizeSummary({ members }: { members: OrderPlayerRow[] }) {
  const rows = sizeSleeveMatrix(members);
  const full = members.filter((m) => m.sleeve === "full").length;
  const preview = sizeCounts(members)
    .map((c) => `${c.size} ${c.count}`)
    .join(" · ");
  return (
    <Collapsible icon={<Shirt />} title="Size summary" preview={preview || "No members"}>
      <table className="w-full text-footnote tabular-nums">
        <thead className="text-caption font-semibold text-text-muted">
          <tr>
            <th scope="col" className="pb-2 text-left">Size</th>
            <th scope="col" className="pb-2 text-right">Full</th>
            <th scope="col" className="pb-2 text-right">Half</th>
            <th scope="col" className="pb-2 text-right">Total</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {rows.map((r) => (
            <tr key={r.size}>
              <th scope="row" className="py-2 text-left font-bold">{r.size}</th>
              <td className={cn("py-2 text-right", !r.full && "text-text-subtle")}>{r.full || "–"}</td>
              <td className={cn("py-2 text-right", !r.half && "text-text-subtle")}>{r.half || "–"}</td>
              <td className="py-2 text-right font-semibold">{r.count}</td>
            </tr>
          ))}
        </tbody>
        <tfoot className="border-t-2 border-border font-bold">
          <tr>
            <th scope="row" className="pt-2 text-left">Total</th>
            <td className="pt-2 text-right">{full}</td>
            <td className="pt-2 text-right">{members.length - full}</td>
            <td className="pt-2 text-right text-primary-700">{members.length}</td>
          </tr>
        </tfoot>
      </table>
    </Collapsible>
  );
}

function DesignSection({ order }: { order: OrderRow }) {
  const [, start] = useTransition();
  const ids = [order.design_front, order.design_back].filter(Boolean) as string[];
  const save = (side: "design_front" | "design_back", id: string | undefined) =>
    start(async () => {
      const r = await setDesign(order.id, side, id ?? null);
      if (!r.ok) toast.error(r.error);
      else toast.success(id ? "Design photo saved" : "Design photo removed");
    });

  const preview =
    ids.length === 0 ? (
      "Not added"
    ) : (
      <span className="flex items-center gap-1.5 pt-0.5">
        {ids.map((id) => (
          // eslint-disable-next-line @next/next/no-img-element -- Cloudinary thumbnail
          <img key={id} src={imageUrl(id, { width: 40, height: 48, fit: "fill" })} alt="" className="h-6 w-5 rounded-[4px] border border-border object-cover" />
        ))}
        <span>{ids.length === 2 ? "Front and back" : order.design_front ? "Front only" : "Back only"}</span>
      </span>
    );

  return (
    <Collapsible icon={<ImageIcon />} title="T-shirt design" preview={preview}>
      <div className="grid grid-cols-2 gap-3">
        {(["design_front", "design_back"] as const).map((side) => (
          <div key={side} className="space-y-1.5">
            <ImageUpload
              kind="design"
              label={side === "design_front" ? "Front" : "Back"}
              hint={side === "design_front" ? "Full front side" : "Full back side"}
              value={order[side] ?? undefined}
              onChange={(id) => save(side, id)}
            />
            {order[side] && (
              <a href={originalUrl(order[side])} target="_blank" rel="noreferrer" className="block text-center text-caption font-semibold text-primary-700 hover:underline">
                Open full size
              </a>
            )}
          </div>
        ))}
      </div>
    </Collapsible>
  );
}

/* ---------------- Members ---------------- */

function MembersSection({ members, onAdd, onEdit }: { members: OrderPlayerRow[]; onAdd: () => void; onEdit: (m: OrderPlayerRow) => void }) {
  const [sleeve, setSleeve] = useState<"all" | Sleeve>("all");
  const [size, setSize] = useState<"all" | Size>("all");
  const dupes = useMemo(() => duplicateNumbers(members), [members]);

  const sleeveOptions: SelectOption<"all" | Sleeve>[] = [
    { value: "all", label: "All sleeves", hint: String(members.length) },
    { value: "full", label: SLEEVE_LABEL.full, hint: String(members.filter((m) => m.sleeve === "full").length) },
    { value: "half", label: SLEEVE_LABEL.half, hint: String(members.filter((m) => m.sleeve === "half").length) },
  ];
  const sizeOptions: SelectOption<"all" | Size>[] = [
    { value: "all", label: "All sizes" },
    ...SIZES.filter((s) => members.some((m) => m.size === s)).map((s) => ({ value: s, label: s, hint: String(members.filter((m) => m.size === s).length) })),
  ];

  const filtered = members.filter((m) => (sleeve === "all" || m.sleeve === sleeve) && (size === "all" || m.size === size));
  const groups = groupBySleeve(filtered);

  return (
    <section className="space-y-3" aria-labelledby="members-title">
      <div className="flex items-center justify-between gap-3">
        <h3 id="members-title" className="flex items-center gap-2 text-sheet-title font-bold tracking-tight">
          Members
          <span className="rounded-pill bg-surface-alt px-2.5 py-0.5 text-caption font-bold text-text-muted tabular-nums">{members.length}</span>
        </h3>
        <Button size="sm" onClick={onAdd} disabled={members.length >= LIMITS.maxMembers}>
          <Plus /> Add member
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-2 lg:max-w-md">
        <Select label="Sleeve" size="sm" value={sleeve} onChange={setSleeve} options={sleeveOptions} />
        <Select label="Size" size="sm" value={size} onChange={setSize} options={sizeOptions} align="end" />
      </div>

      {groups.length === 0 ? (
        <p className="rounded-card border border-border bg-surface py-10 text-center text-footnote text-text-muted">No members match these filters.</p>
      ) : (
        <div className="space-y-3">
          {groups.map((g) => (
            <div key={g.sleeve} className="overflow-hidden rounded-card border border-border bg-surface shadow-sm">
              <div className="flex items-center justify-between bg-surface-alt px-4 py-2.5 sm:px-5">
                <h4 className="text-footnote font-bold">{SLEEVE_LABEL[g.sleeve]}</h4>
                <span className="text-caption font-semibold text-text-muted tabular-nums">{g.members.length}</span>
              </div>

              {/* Phones */}
              <ul className="lg:hidden">
                {g.members.map((m, i) => {
                  const newSize = i === 0 || g.members[i - 1].size !== m.size;
                  return (
                    <li key={m.id} className={cn(i > 0 && (newSize ? "border-t border-border" : "border-t border-border/50"))}>
                      <button type="button" onClick={() => onEdit(m)} className="flex w-full items-center gap-3 px-4 py-3 text-left active:bg-surface-alt">
                        <span className="flex h-9 w-11 shrink-0 items-center justify-center rounded-[8px] bg-primary-50 text-label font-bold text-primary-700 tabular-nums">
                          {m.jersey_number}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center gap-1.5">
                            <span className="truncate text-label font-semibold">{m.name}</span>
                            {dupes.has(m.jersey_number) && <Tag tone="warning">Dup</Tag>}
                          </span>
                          {m.description && <span className="block truncate text-caption text-text-muted">{m.description}</span>}
                        </span>
                        <span className="shrink-0 rounded-pill border border-border px-2.5 py-0.5 text-caption font-bold tabular-nums">{m.size}</span>
                        <ChevronRight className="size-4 shrink-0 text-text-subtle" aria-hidden />
                      </button>
                    </li>
                  );
                })}
              </ul>

              {/* Desktop */}
              <table className="hidden w-full text-left lg:table">
                <thead className="border-y border-border text-caption font-bold tracking-wider text-text-muted uppercase">
                  <tr>
                    <th scope="col" className="w-14 p-3 pl-5">#</th>
                    <th scope="col" className="p-3">Name</th>
                    <th scope="col" className="w-24 p-3">Number</th>
                    <th scope="col" className="w-20 p-3">Size</th>
                    <th scope="col" className="p-3">Description</th>
                    <th scope="col" className="w-12 p-3 pr-5"><span className="sr-only">Edit</span></th>
                  </tr>
                </thead>
                <tbody className="text-footnote">
                  {g.members.map((m, i) => (
                    <tr
                      key={m.id}
                      onClick={() => onEdit(m)}
                      className={cn(
                        "cursor-pointer border-t border-border hover:bg-neutral-50/70",
                        i === 0 && "border-t-0",
                        i > 0 && g.members[i - 1].size !== m.size && "border-t-2 border-t-primary-100",
                      )}
                    >
                      <td className="p-3 pl-5 text-text-muted tabular-nums">{i + 1}</td>
                      <td className="p-3 text-label font-semibold">{m.name}</td>
                      <td className="p-3 font-bold text-primary-700 tabular-nums">
                        {m.jersey_number} {dupes.has(m.jersey_number) && <Tag tone="warning">Dup</Tag>}
                      </td>
                      <td className="p-3 font-bold">{m.size}</td>
                      <td className="max-w-[280px] truncate p-3 text-text-muted">{m.description ?? "—"}</td>
                      <td className="p-3 pr-5 text-right">
                        <button type="button" aria-label={`Edit ${m.name}`} onClick={() => onEdit(m)} className="rounded-pill p-1.5 text-text-subtle hover:bg-surface-alt hover:text-text">
                          <Pencil className="size-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

/* ---------------- Team edit ---------------- */

function TeamSheet({ order, open, onClose }: { order: OrderRow; open: boolean; onClose: () => void }) {
  const initial = { team_name: order.team_name, contact_name: order.contact_name, mobile: order.mobile, description: order.description ?? "" };
  const [form, setForm] = useState(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, start] = useTransition();
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setForm(initial);
      setErrors({});
    }
  }
  const set = (k: keyof typeof form, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const save = () =>
    start(async () => {
      const r = await updateTeam(order.id, form);
      if (!r.ok) {
        setErrors(r.fields ?? {});
        toast.error(r.error);
        return;
      }
      toast.success("Team details saved");
      onClose();
    });

  return (
    <Sheet
      open={open}
      onOpenChange={(o) => !o && onClose()}
      dismissible={!pending}
      title="Edit team details"
      description={order.order_number}
      footer={
        <Button block onClick={save} loading={pending} loadingText="Saving…">
          Save changes
        </Button>
      }
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          save();
        }}
        className="space-y-4"
        noValidate
      >
        <TextField label="Team name" required maxLength={LIMITS.teamName.max} value={form.team_name} onChange={(e) => set("team_name", e.target.value)} error={errors.team_name} />
        <TextField label="Contact person name" required maxLength={LIMITS.contactName.max} value={form.contact_name} onChange={(e) => set("contact_name", e.target.value)} error={errors.contact_name} />
        <TextField
          label="Mobile number"
          required
          prefix="+91"
          type="tel"
          inputMode="numeric"
          maxLength={14}
          value={form.mobile}
          onChange={(e) => set("mobile", e.target.value.replace(/[^\d ]/g, ""))}
          error={errors.mobile}
        />
        <TextAreaField label="Description" optional rows={3} maxLength={LIMITS.orderDescription} value={form.description} onChange={(e) => set("description", e.target.value)} error={errors.description} />
        <button type="submit" hidden />
      </form>
    </Sheet>
  );
}

/* ---------------- Delete order ---------------- */

function DeleteOrderSheet({ order, count, open, onClose }: { order: OrderRow; count: number; open: boolean; onClose: () => void }) {
  const [pending, start] = useTransition();
  return (
    <Sheet
      open={open}
      onOpenChange={(o) => !o && onClose()}
      dismissible={!pending}
      title="Delete this order?"
      description={`${order.order_number} · ${order.team_name}`}
      footer={
        <div className="flex gap-2">
          <Button variant="secondary" block onClick={onClose} disabled={pending}>
            Keep order
          </Button>
          <Button
            variant="destructive"
            block
            loading={pending}
            loadingText="Deleting…"
            onClick={() =>
              start(async () => {
                const r = await deleteOrder(order.id);
                if (r && !r.ok) toast.error(r.error);
              })
            }
          >
            Delete
          </Button>
        </div>
      }
    >
      <p className="text-body text-text">
        The order, its <span className="font-semibold tabular-nums">{count}</span> members and design photos will be removed for good. This can&apos;t be undone.
      </p>
      <p className="text-footnote text-text-muted">If the team just changed their mind, mark it as Cancelled instead.</p>
    </Sheet>
  );
}
