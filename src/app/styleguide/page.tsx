import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Preview } from "./preview";

export const metadata: Metadata = { title: "Component preview" };

// Development-only page for checking the Style Guide components. Hidden in production.
export default function StyleguidePage() {
  if (process.env.NODE_ENV === "production") notFound();
  return <Preview />;
}
