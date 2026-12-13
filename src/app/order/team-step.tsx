"use client";

import { ArrowRight, Shirt, Users } from "lucide-react";
import { toast } from "sonner";
import { useState, type FormEvent } from "react";
import { StickyActionBar } from "@/components/layout/app-bar";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { TextAreaField, TextField } from "@/components/ui/field";
import { ImageUpload } from "@/components/ui/image-upload";
import { storageEnabled } from "@/lib/storage/shared";
import { LIMITS } from "@/lib/constants";
import { fieldErrors, teamSchema } from "@/lib/validation/order";
import type { DraftTeam } from "./draft";

export function TeamStep({
  team,
  onChange,
  onDesign,
  onContinue,
}: {
  team: DraftTeam;
  onChange: (team: DraftTeam) => void;
  /** Uploads finish at any time, so they patch the latest draft instead of a stale copy. */
  onDesign: (side: "design_front" | "design_back", id: string | undefined) => void;
  onContinue: () => void;
}) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [tried, setTried] = useState(false);
  const [uploading, setUploading] = useState(0);
  const busy = (b: boolean) => setUploading((n) => Math.max(0, n + (b ? 1 : -1)));

  const validate = (t: DraftTeam) => {
    const r = teamSchema.safeParse(t);
    const errs = r.success ? {} : fieldErrors(r.error);
    setErrors(errs);
    return r;
  };

  const set = (field: keyof DraftTeam, value: string) => {
    const next = { ...team, [field]: value };
    onChange(next);
    if (tried) validate(next);
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (uploading > 0) {
      toast("Please wait for the photo to finish uploading.");
      return;
    }
    setTried(true);
    const r = validate(team);
    if (!r.success) {
      const first = Object.keys(fieldErrors(r.error))[0];
      document.getElementById(`team-${first}`)?.focus();
      return;
    }
    // Store the cleaned values (trimmed, mobile as 10 digits).
    onChange({ ...team, ...r.data, description: r.data.description ?? "" });
    onContinue();
  };

  return (
    <form id="team-form" onSubmit={submit} noValidate>
      <Card>
        <CardHeader icon={<Users />} title="Team details" subtitle="Who should we contact about this order?" />
        <div className="space-y-4">
          <TextField
            id="team-team_name"
            label="Team name"
            required
            autoComplete="organization"
            autoCapitalize="words"
            enterKeyHint="next"
            maxLength={LIMITS.teamName.max}
            placeholder="e.g. Royal Strikers"
            value={team.team_name}
            onChange={(e) => set("team_name", e.target.value)}
            error={errors.team_name}
          />
          <TextField
            id="team-contact_name"
            label="Contact person name"
            required
            autoComplete="name"
            autoCapitalize="words"
            enterKeyHint="next"
            maxLength={LIMITS.contactName.max}
            placeholder="Who should we call?"
            value={team.contact_name}
            onChange={(e) => set("contact_name", e.target.value)}
            error={errors.contact_name}
          />
          <TextField
            id="team-mobile"
            label="Mobile number"
            required
            prefix="+91"
            type="tel"
            inputMode="numeric"
            autoComplete="tel-national"
            enterKeyHint="next"
            maxLength={14}
            placeholder="98765 43210"
            value={team.mobile}
            onChange={(e) => set("mobile", e.target.value.replace(/[^\d ]/g, ""))}
            error={errors.mobile}
          />
          <TextAreaField
            id="team-description"
            label="Description"
            optional
            maxLength={LIMITS.orderDescription}
            placeholder="Jersey colour, design, delivery date or anything else we should know"
            value={team.description}
            onChange={(e) => set("description", e.target.value)}
            error={errors.description}
          />
        </div>
      </Card>

      {storageEnabled() && (
        <Card className="mt-4">
          <CardHeader
            icon={<Shirt />}
            title={
              <>
                T-shirt design <span className="text-footnote font-normal text-text-muted">(optional)</span>
              </>
            }
            subtitle="Have a design or sample jersey? Add a full photo of the front and back."
          />
          <div className="grid grid-cols-2 gap-3">
            <ImageUpload
              kind="design"
              label="Front"
              hint="Full front side"
              value={team.design_front}
              onChange={(id) => onDesign("design_front", id)}
              onBusyChange={busy}
            />
            <ImageUpload
              kind="design"
              label="Back"
              hint="Full back side"
              value={team.design_back}
              onChange={(id) => onDesign("design_back", id)}
              onBusyChange={busy}
            />
          </div>
          <p className="text-caption text-text-muted">JPG, PNG or HEIC photo. Big photos are made smaller automatically.</p>
        </Card>
      )}

      <StickyActionBar>
        <p className="hidden text-footnote text-text-muted sm:block">Step 1 of 3</p>
        <Button type="submit" form="team-form" size="lg" className="flex-1 sm:max-w-xs" loading={uploading > 0} loadingText="Uploading photo…">
          Continue
          <ArrowRight />
        </Button>
      </StickyActionBar>
    </form>
  );
}
