import { UserPlus } from "lucide-react";
import Link from "next/link";
import { ownerExists } from "@/lib/owner-setup";

/** Shown on the login page only until the owner account has been created. */
export async function SetupLink() {
  if (await ownerExists()) return null;
  return (
    <Link
      href="/admin/setup"
      className="mt-4 flex items-center justify-center gap-2 rounded-sheet border border-primary-200/60 bg-primary-50/60 p-3 text-footnote font-medium text-primary-700 hover:bg-primary-50"
    >
      <UserPlus className="size-4" aria-hidden />
      First time here? Create the owner account
    </Link>
  );
}
