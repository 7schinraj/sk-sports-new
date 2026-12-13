import type { Metadata } from "next";
import { OrderFlow } from "./order-flow";

export const metadata: Metadata = {
  title: "Team jersey order",
  description: "Add your team members, check sizes, and send your jersey order to SK SPORTS.",
};

export default function OrderPage() {
  return <OrderFlow whatsappNumber={process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? null} />;
}
