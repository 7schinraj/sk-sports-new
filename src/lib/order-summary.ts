import { SIZES, SLEEVES, type Size, type Sleeve } from "@/lib/constants";

type Countable = { jersey_number: string; size: Size; sleeve: Sleeve };

/** Jersey numbers used by more than one member. "7" and "07" are different jerseys. */
export function duplicateNumbers(members: readonly Pick<Countable, "jersey_number">[]) {
  const seen = new Map<string, number>();
  for (const m of members) {
    const n = m.jersey_number.trim();
    if (n) seen.set(n, (seen.get(n) ?? 0) + 1);
  }
  return new Set([...seen].filter(([, c]) => c > 1).map(([n]) => n));
}

/** Counts in the fixed XS → 5XL order, only sizes that are used. */
export function sizeCounts(members: readonly Pick<Countable, "size">[]) {
  const counts = new Map<Size, number>();
  for (const m of members) counts.set(m.size, (counts.get(m.size) ?? 0) + 1);
  return SIZES.filter((s) => counts.has(s)).map((size) => ({ size, count: counts.get(size)! }));
}

export function sleeveCounts(members: readonly Pick<Countable, "sleeve">[]) {
  const counts = new Map<Sleeve, number>();
  for (const m of members) counts.set(m.sleeve, (counts.get(m.sleeve) ?? 0) + 1);
  return SLEEVES.filter((s) => counts.has(s)).map((sleeve) => ({ sleeve, count: counts.get(sleeve)! }));
}

/** Size × sleeve grid, for production sheets. */
export function sizeSleeveMatrix(members: readonly Pick<Countable, "size" | "sleeve">[]) {
  return sizeCounts(members).map(({ size, count }) => ({
    size,
    count,
    full: members.filter((m) => m.size === size && m.sleeve === "full").length,
    half: members.filter((m) => m.size === size && m.sleeve === "half").length,
  }));
}

const SLEEVE_RANK: Record<Sleeve, number> = { full: 0, half: 1 };
const SIZE_RANK = Object.fromEntries(SIZES.map((s, i) => [s, i])) as Record<Size, number>;

/**
 * Production order (how SK SPORTS works through an order):
 * Full hand first, sizes small → large (XS … 5XL), then Half hand, small → large.
 * Same size: jersey number low → high, then name. Customers can enter members in any order.
 */
export function sortForProduction<T extends Countable & { name: string }>(members: readonly T[]): T[] {
  return [...members].sort(
    (a, b) =>
      SLEEVE_RANK[a.sleeve] - SLEEVE_RANK[b.sleeve] ||
      SIZE_RANK[a.size] - SIZE_RANK[b.size] ||
      Number(a.jersey_number) - Number(b.jersey_number) ||
      a.jersey_number.length - b.jersey_number.length ||
      a.name.localeCompare(b.name),
  );
}

/** Production-sorted members split by sleeve (Full hand group first). Empty groups are left out. */
export function groupBySleeve<T extends Countable & { name: string }>(members: readonly T[]) {
  const sorted = sortForProduction(members);
  return SLEEVES.map((sleeve) => ({ sleeve, members: sorted.filter((m) => m.sleeve === sleeve) })).filter(
    (g) => g.members.length > 0,
  );
}
