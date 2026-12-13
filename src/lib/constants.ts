// Shared domain constants — the single source for client, server, DB and PDF.

export const SIZES = ["XS", "S", "M", "L", "XL", "XXL", "3XL", "4XL", "5XL"] as const;
export type Size = (typeof SIZES)[number];

export const SLEEVES = ["full", "half"] as const;
export type Sleeve = (typeof SLEEVES)[number];
export const SLEEVE_LABEL: Record<Sleeve, string> = {
  full: "Full hand",
  half: "Half hand",
};

export const ORDER_STATUSES = ["pending", "processing", "completed", "cancelled"] as const;

export const LIMITS = {
  minMembers: 1,
  maxMembers: 100,
  teamName: { min: 2, max: 80 },
  contactName: { min: 2, max: 80 },
  orderDescription: 1000,
  memberName: { min: 1, max: 40 },
  memberDescription: 300,
  jerseyNumber: /^[0-9]{1,3}$/, // text, so "07" and "00" keep their leading zero
  mobile: /^[6-9][0-9]{9}$/, // Indian 10-digit mobile, shown with a fixed +91
} as const;
