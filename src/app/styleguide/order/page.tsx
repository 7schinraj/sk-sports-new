// Dev-only visual preview of the admin order page with made-up data (404 in production).
import { notFound } from "next/navigation";
import { OrderEditor } from "@/app/admin/(console)/orders/[id]/order-editor";
import type { OrderPlayerRow, OrderRow } from "@/lib/database.types";

const T = "2026-12-13T10:30:00.000Z";
const order: OrderRow = { id: "00000000-0000-4000-8000-000000000001", order_number: "SK-2612-0048", team_name: "Royal Strikers Cricket Club", contact_name: "Karthik Raja", mobile: "9876543210", description: "Orange and black, round neck. Need before 20 Dec.", design_front: null, design_back: null, status: "pending", idempotency_key: "x", submitter_ip_hash: null, created_at: T, updated_at: "2026-12-13T10:40:00.000Z" };
const names = ["Arun", "Bala", "Chandru", "Dinesh", "Ezhil", "Farook", "Gokul", "Hari", "Imran", "Jagan", "Karthik", "Lokesh"];
const sizes = ["XL", "S", "M", "L", "XXL", "M", "L", "3XL"] as const;
const members: OrderPlayerRow[] = names.map((n, i) => ({ id: `00000000-0000-4000-8000-0000000001${String(i).padStart(2, "0")}`, order_id: order.id, name: n, jersey_number: String((i * 7) % 99), size: sizes[i % 8], sleeve: i % 3 === 0 ? "half" : "full", description: i === 1 ? "Captain - C badge" : null, position: i, created_at: T, updated_at: T }));

export default function Page() {
  if (process.env.NODE_ENV === "production") notFound();
  return (
    <div className="min-h-screen bg-admin-canvas">
      <div className="mx-auto max-w-admin space-y-4 p-4 sm:p-8">
        <OrderEditor order={order} members={members} />
      </div>
    </div>
  );
}
