"use client";

import { CheckCircle2, Copy, MessageSquare, Plus } from "lucide-react";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { Submitted } from "./draft";

export function SuccessView({
  submitted,
  whatsappNumber,
  onStartNew,
}: {
  submitted: Submitted;
  whatsappNumber: string | null;
  onStartNew: () => void;
}) {
  const message = `Hi SK SPORTS, I sent the jersey order ${submitted.orderNumber} for ${submitted.teamName} (${submitted.memberCount} members).`;
  const waDigits = whatsappNumber?.replace(/\D/g, "");
  const waLink = waDigits ? `https://wa.me/${waDigits}?text=${encodeURIComponent(message)}` : null;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(submitted.orderNumber);
      toast.success("Order number copied!");
    } catch {
      toast("Order number: " + submitted.orderNumber);
    }
  };

  return (
    <main className="mx-auto max-w-md space-y-6 px-4 py-12 text-center">
      <div className="mx-auto flex size-16 items-center justify-center rounded-pill bg-emerald-100 text-emerald-700 motion-safe:animate-[sheet-in_400ms_var(--ease-apple)]">
        <CheckCircle2 className="size-9" aria-hidden />
      </div>

      <div className="space-y-2">
        <span className="inline-flex rounded-pill border border-emerald-200 bg-emerald-50 px-3 py-1 text-caption font-semibold text-emerald-700">
          Order received
        </span>
        <h1 className="text-page-title font-bold tracking-tight">Thank you! Your order is with SK SPORTS.</h1>
        <p className="text-body text-text-muted">
          {submitted.teamName} · <span className="tabular-nums">{submitted.memberCount}</span>{" "}
          {submitted.memberCount === 1 ? "member" : "members"}
        </p>
      </div>

      <Card className="text-left">
        <p className="text-caption font-medium text-text-muted">Your order number</p>
        <div className="flex items-center justify-between gap-3">
          <p className="text-[26px] leading-tight font-bold tracking-tight text-primary-700 tabular-nums">
            {submitted.orderNumber}
          </p>
          <Button variant="tonal" size="pill" onClick={copy}>
            <Copy /> Copy
          </Button>
        </div>
        <p className="text-footnote text-text-muted">Keep this number. Share it with SK SPORTS if you need to change anything.</p>
      </Card>

      <div className="space-y-3">
        {waLink && (
          <a
            href={waLink}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(buttonVariants({ variant: "success", size: "lg", block: true }))}
          >
            <MessageSquare /> Send on WhatsApp
          </a>
        )}
        <Button variant="secondary" size="md" block onClick={onStartNew}>
          <Plus /> Start a new order
        </Button>
      </div>
    </main>
  );
}
