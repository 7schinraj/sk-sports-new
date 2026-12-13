"use client";

import { useState } from "react";
import { toast } from "sonner";
import { pdfFileName } from "@/lib/pdf/filename";

type Order = { id: string; order_number: string; team_name: string };

/**
 * Share the order PDF through the phone's share sheet (WhatsApp, Telegram, Gmail, Drive…).
 * Browsers without file sharing (most desktops) get a normal download instead.
 */
export function useSharePdf(order: Order, jerseys: number) {
  const [busy, setBusy] = useState(false);

  const share = async () => {
    if (busy) return;
    setBusy(true);
    let file: File;
    try {
      // Always fetch fresh, so edits made a moment ago are in the shared file.
      const res = await fetch(`/api/admin/orders/${order.id}/pdf?download=1`, { cache: "no-store" });
      if (res.status === 401) throw new Error("Signed out. Please sign in again.");
      if (!res.ok) throw new Error("Couldn't make the PDF. Please try again.");
      file = new File([await res.blob()], pdfFileName(order), { type: "application/pdf" });
    } catch (e) {
      toast.error(e instanceof Error && e.message ? e.message : "Couldn't make the PDF. Please try again.");
      return;
    } finally {
      setBusy(false);
    }

    const text = `${order.order_number} · ${order.team_name} · ${jerseys} ${jerseys === 1 ? "jersey" : "jerseys"}`;
    await shareFile(file, order.team_name, text);
  };

  return { share, busy };
}

async function shareFile(file: File, title: string, text: string): Promise<void> {
  const data: ShareData = { files: [file], title, text };

  if (typeof navigator.canShare === "function" && navigator.canShare(data)) {
    try {
      await navigator.share(data);
    } catch (e) {
      const name = e instanceof DOMException ? e.name : "";
      if (name === "AbortError") return; // closed the share sheet
      if (name === "NotAllowedError") {
        // Making the PDF took long enough that the browser no longer counts it as a tap (iPhone).
        toast("PDF is ready", { action: { label: "Share", onClick: () => void shareFile(file, title, text) }, duration: 15000 });
        return;
      }
      download(file);
    }
    return;
  }

  download(file);
  toast("PDF downloaded", { description: "This browser can't share files. Send it from your Downloads." });
}

function download(file: File) {
  const url = URL.createObjectURL(file);
  const a = document.createElement("a");
  a.href = url;
  a.download = file.name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}
