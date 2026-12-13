import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// Teach tailwind-merge the custom font-size and radius names from tokens.css,
// so `text-body` and `text-primary-700` are not treated as conflicting classes.
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      "font-size": [
        {
          text: [
            "nano",
            "micro",
            "caption",
            "footnote",
            "label",
            "body",
            "input",
            "wordmark",
            "title-sm",
            "sheet-title",
            "bar-value",
            "page-title",
            "hero-title",
          ],
        },
      ],
      rounded: [{ rounded: ["pill", "card", "sheet", "thumb", "tag"] }],
      shadow: [{ shadow: ["glass", "primary", "modal", "sidebar"] }],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** 9876543210 → "+91 98765 43210" (Style Guide: Phone). */
export function formatPhone(digits: string) {
  const d = digits.replace(/\D/g, "").slice(-10);
  if (d.length !== 10) return digits;
  return `+91 ${d.slice(0, 5)} ${d.slice(5)}`;
}

/** Indian grouping, no decimals. Use inside a `tabular-nums` element. */
export function formatCount(n: number) {
  return n.toLocaleString("en-IN");
}
