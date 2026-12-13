"use client";

import { Shirt } from "lucide-react";
import {
  ViewTransition,
  addTransitionType,
  startTransition,
  useLayoutEffect,
  useRef,
} from "react";
import { WaveHero } from "@/components/brand/wave-hero";
import { AppBar } from "@/components/layout/app-bar";
import { Tag } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { useDraft, type Step } from "./draft";
import { MembersStep } from "./members-step";
import { ReviewStep } from "./review-step";
import { SuccessView } from "./success-view";
import { TeamStep } from "./team-step";

const STEPS: { id: Step; label: string }[] = [
  { id: "team", label: "Team" },
  { id: "members", label: "Members" },
  { id: "review", label: "Review" },
];

function StepIndicator({ current }: { current: Step }) {
  const index = STEPS.findIndex((s) => s.id === current);
  return (
    <ol className="flex items-center gap-2" aria-label="Order steps">
      {STEPS.map((s, i) => {
        const done = i < index;
        const active = i === index;
        return (
          <li
            key={s.id}
            className="flex flex-1 flex-col gap-1.5"
            aria-current={active ? "step" : undefined}
          >
            <span className="h-1 overflow-hidden rounded-pill bg-border">
              <span
                className={cn(
                  "block h-full origin-left rounded-pill bg-primary transition-transform duration-500 ease-out",
                  done || active ? "scale-x-100" : "scale-x-0",
                )}
              />
            </span>
            <span
              className={cn(
                "text-caption",
                active
                  ? "font-semibold text-primary-700"
                  : done
                    ? "font-medium text-text"
                    : "text-text-muted",
              )}
            >
              {i + 1}. {s.label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

export function OrderFlow({
  whatsappNumber,
}: {
  whatsappNumber: string | null;
}) {
  const { draft, update, ready, submitted, markSubmitted, startNew } =
    useDraft();
  const topRef = useRef<HTMLDivElement>(null);

  const order = STEPS.map((s) => s.id);
  const goTo = (step: Step) =>
    startTransition(() => {
      addTransitionType(
        order.indexOf(step) > order.indexOf(draft.step) ? "forward" : "back",
      );
      update((d) => ({ ...d, step }));
    });

  // New step → back to the top before the new screen is painted (so it slides in at the top).
  useLayoutEffect(() => {
    if (ready) window.scrollTo({ top: 0 });
  }, [draft.step, ready]);

  if (!ready) {
    return (
      <div className="min-h-screen bg-bg">
        <AppBar />
        <div className="mx-auto max-w-content space-y-4 px-4 py-8" aria-busy>
          <div className="h-6 w-2/3 animate-pulse rounded-tag bg-surface-alt" />
          <div className="h-56 animate-pulse rounded-sheet bg-surface-alt" />
        </div>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-bg">
        <AppBar />
        <ViewTransition enter="rise-in" default="none">
          <SuccessView
            submitted={submitted}
            whatsappNumber={whatsappNumber}
            onStartNew={() => startTransition(startNew)}
          />
        </ViewTransition>
      </div>
    );
  }

  const resumed = draft.members.length > 0 && draft.step !== "review";

  return (
    <div ref={topRef} className="min-h-screen bg-bg pb-40">
      <AppBar
        right={
          draft.members.length > 0 ? (
            <Tag tone="neutral" className="tabular-nums">
              {draft.members.length} saved
            </Tag>
          ) : undefined
        }
      />

      <WaveHero compact={draft.step !== "team"}>
        {draft.step === "team" ? (
          <div className="text-center">
            <span className="inline-flex items-center gap-1.5 rounded-pill bg-primary-100/80 px-3 py-1 text-caption font-semibold text-primary-700">
              <Shirt className="size-3.5" aria-hidden /> Team jersey order
            </span>
            <h1 className="mt-3 text-hero-title font-bold tracking-tight md:text-[32px]">
              Send your team&apos;s jersey order.
            </h1>
            <p className="mt-1 text-footnote text-text-muted">
              Add every member, check the sizes, and submit once.
            </p>
          </div>
        ) : (
          <h1 className="text-page-title font-bold tracking-tight">
            {draft.step === "members" ? "Add members" : "Review your order"}
          </h1>
        )}
      </WaveHero>

      <main className="mx-auto max-w-content space-y-5 px-4">
        <StepIndicator current={draft.step} />

        {resumed && draft.step === "team" && (
          <p className="text-footnote text-text-muted">
            Welcome back. Your {draft.members.length} saved members are still
            here.
          </p>
        )}

        <ViewTransition
          key={draft.step}
          enter={{
            forward: "slide-in-right",
            back: "slide-in-left",
            default: "none",
          }}
          exit={{
            forward: "slide-out-left",
            back: "slide-out-right",
            default: "none",
          }}
          default="none"
        >
          <div className="space-y-5">
            {draft.step === "team" && (
              <TeamStep
                team={draft.team}
                onChange={(team) => update((d) => ({ ...d, team }))}
              onDesign={(side, id) => update((d) => ({ ...d, team: { ...d.team, [side]: id } }))}
                onContinue={() => goTo("members")}
              />
            )}

            {draft.step === "members" && (
              <MembersStep
                draft={draft}
                update={update}
                onEditTeam={() => goTo("team")}
                onReview={() => goTo("review")}
              />
            )}

            {draft.step === "review" && (
              <ReviewStep
                draft={draft}
                onEditTeam={() => goTo("team")}
                onEditMembers={() => goTo("members")}
                onSubmitted={(s) => startTransition(() => markSubmitted(s))}
              />
            )}
          </div>
        </ViewTransition>
      </main>
    </div>
  );
}
