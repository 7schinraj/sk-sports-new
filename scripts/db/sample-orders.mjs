// Adds or removes sample orders for testing the admin screens.
//   npm run db:samples          add 24 sample orders ("Sample · …")
//   npm run db:samples -- --remove   delete them
import { randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import pg from "pg";

const db = new pg.Client({ connectionString: process.env.SUPABASE_DB_URL, ssl: { rejectUnauthorized: false } });
await db.connect();

if (process.argv.includes("--remove")) {
  const r = await db.query("delete from public.orders where team_name like 'Sample · %'");
  const left = (await db.query("select count(*)::int n from public.orders")).rows[0].n;
  if (left === 0) await db.query("alter sequence public.order_number_seq restart with 1");
  console.log(`Removed ${r.rowCount} sample orders.`);
  await db.end();
  process.exit(0);
}

const service = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SECRET_KEY, { auth: { persistSession: false } });
const teams = ["Royal Strikers", "Chennai Warriors", "Madurai Panthers", "Coimbatore Kings", "Salem Spartans", "Trichy Titans", "Erode Eagles", "Vellore Vikings", "Tirunelveli Tigers", "Karur Chargers", "Hosur Hawks", "Nagercoil Knights"];
const names = ["Arun", "Bala", "Chandru", "Dinesh", "Ezhil", "Farook", "Gokul", "Hari", "Imran", "Jagan", "Karthik", "Lokesh", "Mani", "Naveen", "Prakash", "Ravi", "Siva", "Tamil", "Vijay", "Yusuf"];
const sizes = ["S", "M", "M", "L", "L", "L", "XL", "XL", "XXL", "3XL"];
const statuses = ["pending", "pending", "processing", "completed", "pending", "cancelled"];

// Sample data only: allow back-dating created_at, then switch the protection back on.
await db.query("alter table public.orders disable trigger orders_protect_identity");
try {
for (let i = 0; i < 24; i++) {
  const n = 3 + ((i * 7) % 28);
  const members = Array.from({ length: n }, (_, j) => ({
    name: `${names[(i + j) % names.length]}${j >= names.length ? " " + (j + 1) : ""}`,
    jersey_number: String(j === 2 ? 7 : (j * 3 + 1) % 100),
    size: sizes[(i + j) % sizes.length],
    sleeve: (i + j) % 3 ? "half" : "full",
    description: j === 0 ? "Captain" : null,
  }));
  const { data, error } = await service.rpc("submit_order", {
    payload: {
      idempotency_key: randomUUID(),
      team_name: `Sample · ${teams[i % teams.length]}${i >= teams.length ? " B" : ""}`,
      contact_name: names[i % names.length] + " Kumar",
      mobile: `98${String(76543210 + i).padStart(8, "0")}`,
      description: i % 4 === 0 ? "Orange and black, round neck" : null,
      members,
    },
  });
  if (error) throw new Error(error.message);
  const status = statuses[i % statuses.length];
  await db.query(
    "update public.orders set status = $2, created_at = now() - ($3 || ' hours')::interval where id = $1",
    [data[0].order_id, status, String(i * 9)],
  );
}
} finally {
  await db.query("alter table public.orders enable trigger orders_protect_identity");
}
console.log("Added 24 sample orders.");
await db.end();
