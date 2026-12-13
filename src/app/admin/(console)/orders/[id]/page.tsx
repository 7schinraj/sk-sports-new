import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireOwner } from "@/lib/auth";
import { getOrderWithMembers } from "@/lib/orders";
import { OrderEditor } from "./order-editor";

export const metadata: Metadata = { title: "Order details" };

export default async function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await requireOwner();
  const { id } = await params;
  const data = await getOrderWithMembers(id);
  if (!data) notFound();

  return (
    <>
      <Link href="/admin/orders" className="-mb-1 inline-flex items-center gap-1.5 text-footnote font-medium text-text-muted hover:text-text">
        <ArrowLeft className="size-4" aria-hidden /> All orders
      </Link>
      <OrderEditor order={data.order} members={data.members} />
    </>
  );
}
