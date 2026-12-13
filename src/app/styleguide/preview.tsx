"use client";

import { ClipboardList, Package, Plus, Shirt, Trash2, Users } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { AppBar, StickyActionBar } from "@/components/layout/app-bar";
import { StatusPill, Tag } from "@/components/ui/badge";
import { Button, IconButton } from "@/components/ui/button";
import { Card, CardHeader, EmptyState, MetricCard, Notice } from "@/components/ui/card";
import { ChipGroup } from "@/components/ui/chip-group";
import { TextAreaField, TextField } from "@/components/ui/field";
import { ORDER_STATUSES, SIZES, SLEEVES, SLEEVE_LABEL, type Size, type Sleeve } from "@/lib/constants";

function WaveHero() {
  return (
    <div className="relative flex min-h-[180px] flex-col justify-end overflow-hidden bg-white pt-4 pb-8 md:min-h-[220px]">
      <svg className="wave-layer" style={{ ["--wave-speed" as string]: "28s", opacity: "var(--wave-opacity-back)" }} viewBox="0 0 1440 200" preserveAspectRatio="none" aria-hidden>
        <path fill="var(--color-primary-200)" d="M0,120 C240,60 480,180 720,120 C960,60 1200,180 1440,120 L1440,200 L0,200 Z" />
      </svg>
      <svg className="wave-layer" style={{ ["--wave-speed" as string]: "20s", opacity: "var(--wave-opacity-mid)" }} viewBox="0 0 1440 200" preserveAspectRatio="none" aria-hidden>
        <path fill="var(--color-primary-300)" d="M0,100 C180,40 540,160 720,100 C900,40 1260,160 1440,100 L1440,200 L0,200 Z" />
      </svg>
      <svg className="wave-layer" style={{ ["--wave-speed" as string]: "14s", opacity: "var(--wave-opacity-front)" }} viewBox="0 0 1440 200" preserveAspectRatio="none" aria-hidden>
        <path fill="var(--color-primary-400)" d="M0,140 C360,80 720,180 1080,110 C1260,75 1380,130 1440,140 L1440,200 L0,200 Z" />
      </svg>
      <div className="absolute inset-0 bg-linear-to-b from-transparent via-transparent to-white" />
      <div className="relative mx-auto w-full max-w-content px-4 text-center">
        <span className="inline-flex items-center gap-1.5 rounded-pill bg-primary-100/80 px-3 py-1 text-caption font-semibold text-primary-700">
          <Shirt className="size-3.5" aria-hidden /> Team jersey order
        </span>
        <h1 className="mt-3 text-hero-title font-bold tracking-tight text-text md:text-[32px]">
          Send your team&apos;s jersey order.
        </h1>
        <p className="mt-1 text-footnote text-text-muted">Add every member, check the sizes, and submit once.</p>
      </div>
    </div>
  );
}

export function Preview() {
  const [size, setSize] = useState<Size | undefined>("L");
  const [sleeve, setSleeve] = useState<Sleeve | undefined>();
  const [loading, setLoading] = useState(false);

  return (
    <div className="min-h-screen bg-bg pb-36">
      <AppBar right={<Tag tone="neutral">Phase 0 preview</Tag>} />
      <WaveHero />

      <main className="mx-auto max-w-content space-y-5 px-4">
        <Card>
          <CardHeader icon={<Users />} title="Team details" subtitle="Who should we contact about this order?" />
          <div className="space-y-4">
            <TextField label="Team name" required placeholder="e.g. Royal Strikers" />
            <TextField
              label="Mobile number"
              required
              prefix="+91"
              inputMode="numeric"
              placeholder="98765 43210"
              error="Enter a valid 10-digit mobile number."
            />
            <TextAreaField label="Description" optional placeholder="Colours, logo or anything else we should know" />
          </div>
        </Card>

        <Card>
          <CardHeader
            icon={<Shirt />}
            title="Member 1"
            subtitle="#10 · L · Half hand"
            action={
              <IconButton aria-label="Remove member 1" bordered>
                <Trash2 />
              </IconButton>
            }
          />
          <div className="space-y-4">
            <div className="grid grid-cols-[1fr_96px] gap-3">
              <TextField label="Name" required placeholder="Name on jersey" />
              <TextField label="Number" required inputMode="numeric" placeholder="10" />
            </div>
            <ChipGroup label="Size" required options={SIZES.map((s) => ({ value: s, label: s }))} value={size} onChange={setSize} />
            <ChipGroup
              label="Sleeve type"
              required
              options={SLEEVES.map((s) => ({ value: s, label: SLEEVE_LABEL[s] }))}
              value={sleeve}
              onChange={setSleeve}
              error={sleeve ? undefined : "Choose a sleeve type."}
            />
          </div>
        </Card>

        <Card>
          <h2 className="text-body font-bold tracking-tight">Buttons</h2>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline">
              <Plus /> Add member
            </Button>
            <Button variant="secondary">Cancel</Button>
            <Button variant="tonal" size="pill">
              Tonal pill
            </Button>
            <Button variant="destructive" size="sm">
              <Trash2 /> Delete
            </Button>
            <Button variant="success" size="md">
              WhatsApp
            </Button>
            <Button variant="link">Text link</Button>
          </div>
          <Button
            size="lg"
            block
            loading={loading}
            loadingText="Submitting order…"
            onClick={() => {
              setLoading(true);
              setTimeout(() => {
                setLoading(false);
                toast.success("Order submitted!");
              }, 1200);
            }}
          >
            Submit order
          </Button>
        </Card>

        <Card>
          <h2 className="text-body font-bold tracking-tight">Status and tags</h2>
          <div className="flex flex-wrap gap-2">
            {ORDER_STATUSES.map((s) => (
              <StatusPill key={s} status={s} bordered />
            ))}
            <Tag>Optional</Tag>
            <Tag tone="warning">Duplicate number</Tag>
          </div>
          <Notice>We only use your number to confirm this order.</Notice>
          <Notice tone="error">2 members are missing a size.</Notice>
        </Card>

        <div className="rounded-sheet border border-border bg-admin-canvas p-4">
          <p className="mb-3 text-caption font-medium text-text-muted">Admin metric cards (on admin-canvas)</p>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <MetricCard label="Total orders" value="128" icon={<ClipboardList />} />
            <MetricCard label="Total members" value="1,942" icon={<Users />} />
            <MetricCard label="Pending" value="12" icon={<Package />} sub="Waiting to start" />
          </div>
        </div>

        <Card>
          <EmptyState icon={<ClipboardList />} title="No orders yet" line="New team orders will appear here." action={<Button size="sm">Refresh</Button>} />
        </Card>
      </main>

      <StickyActionBar>
        <div>
          <p className="text-micro font-semibold text-text-muted">Members</p>
          <p className="text-bar-value font-bold tabular-nums">12</p>
        </div>
        <div className="flex flex-1 justify-end gap-2">
          <Button variant="outline" className="flex-1 sm:flex-none">
            <Plus /> Add member
          </Button>
          <Button className="flex-1 sm:flex-none">Submit order</Button>
        </div>
      </StickyActionBar>
    </div>
  );
}
