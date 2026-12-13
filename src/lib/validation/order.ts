import { z } from "zod";
import { LIMITS, SIZES, SLEEVES } from "@/lib/constants";
import { storageIdPattern } from "@/lib/storage/shared";
import { toTitleCase } from "@/lib/text";

// One schema for the browser form AND the server API, so the rules can never drift apart.
// The database CHECK constraints enforce the same limits a third time.
// Names may contain anything (emojis, symbols, Tamil); they are saved in Title Case.

/** Keep digits only; drop a leading +91 / 91 / 0 so "+91 98765 43210" → "9876543210". */
export function normalizeMobile(raw: string) {
  let d = raw.replace(/\D/g, "");
  if (d.length === 12 && d.startsWith("91")) d = d.slice(2);
  if (d.length === 11 && d.startsWith("0")) d = d.slice(1);
  return d;
}

const optionalText = (max: number, label: string) =>
  z
    .string()
    .trim()
    .max(max, `${label} can be up to ${max} characters.`)
    .optional()
    .transform((v) => (v ? v : undefined));

/** Optional uploaded design photo: a Cloudinary id we issued ("" means none). */
const designId = z
  .string()
  .optional()
  .transform((v) => (v ? v : undefined))
  .pipe(z.string().regex(storageIdPattern("design"), "Upload the design photo again.").optional());

export const teamSchema = z.object({
  team_name: z
    .string()
    .trim()
    .min(LIMITS.teamName.min, "Enter your team name.")
    .max(LIMITS.teamName.max, `Team name can be up to ${LIMITS.teamName.max} characters.`)
    .transform(toTitleCase),
  contact_name: z
    .string()
    .trim()
    .min(LIMITS.contactName.min, "Enter the contact person's name.")
    .max(LIMITS.contactName.max, `Name can be up to ${LIMITS.contactName.max} characters.`)
    .transform(toTitleCase),
  mobile: z
    .string()
    .transform(normalizeMobile)
    .pipe(z.string().regex(LIMITS.mobile, "Enter a valid 10-digit mobile number.")),
  description: optionalText(LIMITS.orderDescription, "Description"),
  design_front: designId,
  design_back: designId,
});

export const memberSchema = z.object({
  name: z
    .string()
    .trim()
    .min(LIMITS.memberName.min, "Enter a name.")
    .max(LIMITS.memberName.max, `Name can be up to ${LIMITS.memberName.max} characters.`)
    .transform(toTitleCase),
  jersey_number: z
    .string()
    .trim()
    .regex(LIMITS.jerseyNumber, "Enter a jersey number (0–999)."),
  size: z.enum(SIZES, { error: "Choose a size." }),
  sleeve: z.enum(SLEEVES, { error: "Choose a sleeve type." }),
  description: optionalText(LIMITS.memberDescription, "Description"),
});

/** Body of POST /api/orders. Unknown keys are rejected. */
export const submitOrderSchema = teamSchema
  .extend({
    idempotency_key: z.uuid(),
    members: z
      .array(memberSchema.strict())
      .min(LIMITS.minMembers, "Add at least one member.")
      .max(LIMITS.maxMembers, `An order can have up to ${LIMITS.maxMembers} members.`),
    website: z.string().max(0).optional(), // honeypot: real people never fill this
  })
  .strict();

export type TeamInput = z.input<typeof teamSchema>;
export type Team = z.output<typeof teamSchema>;
export type MemberInput = z.input<typeof memberSchema>;
export type Member = z.output<typeof memberSchema>;
export type SubmitOrderInput = z.input<typeof submitOrderSchema>;

/** Flatten Zod issues to { field: firstMessage }. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".");
    if (!(key in out)) out[key] = issue.message;
  }
  return out;
}
