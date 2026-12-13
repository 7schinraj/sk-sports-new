"use client";

import { useCallback, useEffect, useState } from "react";
import type { Size, Sleeve } from "@/lib/constants";

// The in-progress order lives in this browser's localStorage until Submit, so a refresh,
// a closed tab or a dropped network never loses saved members. The database is only
// written once, on Submit (POST /api/orders).

export type Step = "team" | "members" | "review";

export type DraftTeam = {
  team_name: string;
  contact_name: string;
  mobile: string;
  description: string;
  /** Cloudinary ids of the optional design photos (uploaded straight away). */
  design_front?: string;
  design_back?: string;
};

export type DraftMember = {
  id: string; // local only
  name: string;
  jersey_number: string;
  size: Size;
  sleeve: Sleeve;
  description: string;
};

export type Draft = {
  version: 1;
  step: Step;
  team: DraftTeam;
  members: DraftMember[];
  /** Sent with the order; the same key on a retry returns the same order. */
  idempotencyKey: string;
  /** Last size/sleeve picked, pre-selected for the next member. */
  lastSize?: Size;
  lastSleeve?: Sleeve;
};

export type Submitted = { orderNumber: string; teamName: string; memberCount: number; at: string };

const DRAFT_KEY = "sk-sports:order-draft:v1";
const SUBMITTED_KEY = "sk-sports:last-submitted:v1";

export function newId() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : "10000000-1000-4000-8000-100000000000".replace(/[018]/g, (c) =>
        (Number(c) ^ (Math.random() * 16) >> (Number(c) / 4)).toString(16),
      );
}

export function emptyDraft(idempotencyKey: string = newId()): Draft {
  return {
    version: 1,
    step: "team",
    team: { team_name: "", contact_name: "", mobile: "", description: "" },
    members: [],
    idempotencyKey,
  };
}

function read<T>(key: string): T | null {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function write(key: string, value: unknown) {
  try {
    if (value === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Private mode / storage full: the form still works, it just won't survive a refresh.
  }
}

/** Draft state that auto-saves to localStorage. `ready` is false until it has been read. */
export function useDraft() {
  // The real key is created after hydration (randomUUID must not run during prerender).
  const [draft, setDraft] = useState<Draft>(() => emptyDraft(""));
  const [submitted, setSubmitted] = useState<Submitted | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const saved = read<Draft>(DRAFT_KEY);
    const last = read<Submitted>(SUBMITTED_KEY);
    /* eslint-disable react-hooks/set-state-in-effect -- one-time hydration from localStorage */
    if (saved?.version === 1 && Array.isArray(saved.members) && saved.idempotencyKey) setDraft(saved);
    else setDraft(emptyDraft());
    if (last) setSubmitted(last);
    setReady(true);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  // Only write after the saved draft has been read, so an empty first render never overwrites it.
  useEffect(() => {
    if (ready) write(DRAFT_KEY, draft);
  }, [draft, ready]);

  const update = useCallback((fn: (d: Draft) => Draft) => setDraft((d) => fn(d)), []);

  const markSubmitted = useCallback((s: Submitted) => {
    write(SUBMITTED_KEY, s);
    setSubmitted(s);
    setDraft(emptyDraft());
  }, []);

  const startNew = useCallback(() => {
    write(SUBMITTED_KEY, null);
    setSubmitted(null);
    setDraft(emptyDraft());
  }, []);

  return { draft, update, ready, submitted, markSubmitted, startNew };
}
