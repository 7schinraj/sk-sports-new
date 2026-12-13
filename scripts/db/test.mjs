// Security and data-integrity checks against the live Supabase project.
// Creates test orders named "__sktest__…" and deletes them at the end.
//
//   npm run db:test
import { randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import pg from "pg";

const URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const PUBLISHABLE = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const SECRET = process.env.SUPABASE_SECRET_KEY;
const DB_URL = process.env.SUPABASE_DB_URL;
for (const [k, v] of Object.entries({ URL, PUBLISHABLE, SECRET, DB_URL })) {
  if (!v) {
    console.error(`Missing env: ${k}`);
    process.exit(1);
  }
}

const opts = { auth: { persistSession: false, autoRefreshToken: false } };
const anon = createClient(URL, PUBLISHABLE, opts);
const service = createClient(URL, SECRET, opts);
const db = new pg.Client({ connectionString: DB_URL, ssl: { rejectUnauthorized: false } });
await db.connect();

const PREFIX = "__sktest__";
let passed = 0;
let failed = 0;

async function check(name, fn) {
  try {
    await fn();
    passed++;
    console.log(`  ✓ ${name}`);
  } catch (err) {
    failed++;
    console.log(`  ✗ ${name}\n      ${err.message}`);
  }
}
function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

const member = (i, extra = {}) => ({
  name: `Member ${i}`,
  jersey_number: String(i % 1000),
  size: "L",
  sleeve: i % 2 ? "half" : "full",
  ...extra,
});
const payload = (members, extra = {}) => ({
  idempotency_key: randomUUID(),
  team_name: `${PREFIX}Team ${Math.random().toString(36).slice(2, 7)}`,
  contact_name: "Test Contact",
  mobile: "9876543210",
  description: "test",
  members,
  ...extra,
});
const submit = (p, ip_hash = null) => service.rpc("submit_order", { payload: p, ip_hash });
const orderExists = async (key) =>
  (await db.query("select 1 from public.orders where idempotency_key = $1", [key])).rowCount > 0;

try {
  console.log("\nPublic access (publishable key) — must see and change nothing");

  for (const table of ["orders", "order_players", "profiles", "order_summaries"]) {
    await check(`cannot read ${table}`, async () => {
      const { data, error } = await anon.from(table).select("*").limit(1);
      assert(error || (data && data.length === 0), `returned ${data?.length} rows`);
    });
  }
  await check("cannot insert into orders", async () => {
    const { error } = await anon.from("orders").insert({
      order_number: "X", team_name: "Hack", contact_name: "Hack", mobile: "9876543210", idempotency_key: randomUUID(),
    });
    assert(error, "insert succeeded");
  });
  await check("cannot call submit_order (must go through the API)", async () => {
    const { error } = await anon.rpc("submit_order", { payload: payload([member(1)]) });
    assert(error, "anon could call submit_order");
  });
  await check("cannot call dashboard_stats", async () => {
    const { error } = await anon.rpc("dashboard_stats");
    assert(error, "anon could call dashboard_stats");
  });
  await check("is_owner() is false for the public", async () => {
    const { data, error } = await anon.rpc("is_owner");
    assert(!error && data === false, `got ${JSON.stringify(data)} ${error?.message ?? ""}`);
  });

  console.log("\nsubmit_order (server, secret key)");

  const good = payload([
    member(1, { jersey_number: "07", name: "  Arun  ", description: "Captain" }),
    member(2, { size: "3XL" }),
    member(3, { size: "XS", sleeve: "full" }),
  ]);
  let first;
  await check("saves an order with all members", async () => {
    const { data, error } = await submit(good);
    assert(!error, error?.message);
    first = data[0];
    assert(first.created === true, "created should be true");
    assert(/^SK-\d{4}-\d{4,}$/.test(first.order_number), `bad order number ${first.order_number}`);
  });
  await check("members keep entry order, leading zeros and trimmed names", async () => {
    const { rows } = await db.query(
      "select name, jersey_number, size, sleeve, description from public.order_players where order_id = $1 order by position",
      [first.order_id],
    );
    assert(rows.length === 3, `expected 3 members, got ${rows.length}`);
    assert(rows[0].name === "Arun" && rows[0].jersey_number === "07", JSON.stringify(rows[0]));
    assert(rows[1].size === "3XL" && rows[2].size === "XS", "sizes out of order");
  });
  await check("same idempotency key returns the same order (no duplicate)", async () => {
    const { data, error } = await submit(good);
    assert(!error, error?.message);
    assert(data[0].order_id === first.order_id && data[0].created === false, JSON.stringify(data[0]));
    const { rows } = await db.query("select count(*)::int n from public.orders where idempotency_key = $1", [good.idempotency_key]);
    assert(rows[0].n === 1, `found ${rows[0].n} orders`);
  });
  await check("100 members is accepted", async () => {
    const p = payload(Array.from({ length: 100 }, (_, i) => member(i + 1)));
    const { data, error } = await submit(p);
    assert(!error, error?.message);
    globalThis.hundredOrderId = data[0].order_id;
  });
  await check("101 members is rejected and nothing is saved", async () => {
    const p = payload(Array.from({ length: 101 }, (_, i) => member(i + 1)));
    const { error } = await submit(p);
    assert(error, "101 members accepted");
    assert(!(await orderExists(p.idempotency_key)), "order row was saved");
  });
  await check("zero members is rejected", async () => {
    const { error } = await submit(payload([]));
    assert(error, "empty order accepted");
  });
  await check("atomic: a bad member #50 saves nothing at all", async () => {
    const members = Array.from({ length: 60 }, (_, i) => member(i + 1));
    members[49].jersey_number = "abcd";
    const p = payload(members);
    const { error } = await submit(p);
    assert(error, "bad member accepted");
    assert(!(await orderExists(p.idempotency_key)), "partial order was saved");
  });
  await check("invalid size is rejected", async () => {
    const { error } = await submit(payload([member(1, { size: "XXXL" })]));
    assert(error, "XXXL accepted");
  });
  await check("invalid mobile is rejected", async () => {
    const { error } = await submit(payload([member(1)], { mobile: "12345" }));
    assert(error, "bad mobile accepted");
  });
  await check("too-long name (41 chars) is rejected", async () => {
    const { error } = await submit(payload([member(1, { name: "x".repeat(41) })]));
    assert(error, "41-char name accepted");
  });
  await check("rate limit: 6th order from one IP within 10 minutes is refused", async () => {
    const ip = `test-${randomUUID()}`;
    for (let i = 0; i < 5; i++) {
      const { error } = await submit(payload([member(1)]), ip);
      assert(!error, `order ${i + 1} failed: ${error?.message}`);
    }
    const { error } = await submit(payload([member(1)]), ip);
    assert(error && /rate_limited/.test(error.message), `6th order: ${error?.message ?? "accepted"}`);
  });

  console.log("\nDatabase rules");

  await check("only one owner can exist", async () => {
    await db.query("begin");
    try {
      const a = randomUUID(), b = randomUUID();
      for (const id of [a, b]) await db.query("insert into auth.users (id, aud, role, email, created_at, updated_at) values ($1, 'authenticated', 'authenticated', $2, now(), now())", [id, `${id}@example.test`]);
      await db.query("delete from public.profiles");
      await db.query("insert into public.profiles (id, role) values ($1, 'owner')", [a]);
      try {
        await db.query("insert into public.profiles (id, role) values ($1, 'owner')", [b]);
        throw new Error("second owner inserted");
      } catch (err) {
        assert(/profiles_single_owner_idx|duplicate key/.test(err.message), err.message);
      }
    } finally {
      await db.query("rollback");
    }
  });

  await check("trigger blocks a 101st member added later (admin edits too)", async () => {
    try {
      await db.query(
        "insert into public.order_players (order_id, name, jersey_number, size, sleeve, position) values ($1, 'Extra', '99', 'M', 'full', 100)",
        [globalThis.hundredOrderId],
      );
      throw new Error("101st member inserted");
    } catch (err) {
      assert(/member_limit/.test(err.message), err.message);
    }
  });

  // Simulate signed-in users inside a transaction that is always rolled back.
  const asUser = async (sub, fn) => {
    await db.query("begin");
    try {
      await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub, role: "authenticated" })]);
      await db.query("set local role authenticated");
      return await fn();
    } finally {
      await db.query("rollback");
    }
  };

  await check("a signed-in user who is not the owner sees no orders", async () => {
    const rows = await asUser(randomUUID(), async () => (await db.query("select count(*)::int n from public.orders")).rows);
    assert(rows[0].n === 0, `non-owner saw ${rows[0].n} orders`);
  });

  await check("the owner can read and edit status, team, members and designs (temporary owner, rolled back)", async () => {
    const ownerId = randomUUID();
    await db.query("begin");
    try {
      await db.query(
        "insert into auth.users (id, aud, role, email, created_at, updated_at) values ($1, 'authenticated', 'authenticated', $2, now(), now())",
        [ownerId, `${ownerId}@example.test`],
      );
      await db.query("delete from public.profiles"); // rolled back below; only one owner may exist
      await db.query("insert into public.profiles (id, role) values ($1, 'owner')", [ownerId]);
      await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: ownerId, role: "authenticated" })]);
      await db.query("set local role authenticated");

      const seen = await db.query("select count(*)::int n from public.orders where id = $1", [first.order_id]);
      assert(seen.rows[0].n === 1, "owner cannot see the order");

      const upd = await db.query("update public.orders set status = 'processing' where id = $1", [first.order_id]);
      assert(upd.rowCount === 1, "owner could not update status");

      const ins = await db.query(
        "insert into public.order_players (order_id, name, jersey_number, size, sleeve, position) values ($1, 'New', '5', 'M', 'half', 3)",
        [first.order_id],
      );
      assert(ins.rowCount === 1, "owner could not add a member");

      const team = await db.query(
        "update public.orders set team_name = 'Edited Team', contact_name = 'Edited', mobile = '9123456789', description = null where id = $1",
        [first.order_id],
      );
      assert(team.rowCount === 1, "owner could not edit team details");

      const pid = (await db.query("select id from public.order_players where order_id = $1 order by position limit 1", [first.order_id])).rows[0].id;
      const edit = await db.query("update public.order_players set name = 'Renamed', size = 'XL', sleeve = 'full' where id = $1", [pid]);
      assert(edit.rowCount === 1, "owner could not edit a member");
      const del = await db.query("delete from public.order_players where id = $1", [pid]);
      assert(del.rowCount === 1, "owner could not delete a member");

      const design = await db.query("update public.orders set design_front = $2 where id = $1", [first.order_id, `sk-sports/designs/${randomUUID()}`]);
      assert(design.rowCount === 1, "owner could not set a design photo");
      await db.query("savepoint s0");
      try {
        await db.query("update public.orders set design_back = 'https://evil.example/x.png' where id = $1", [first.order_id]);
        throw new Error("a foreign design link was accepted");
      } catch (err) {
        assert(/design_back_format/.test(err.message), err.message);
        await db.query("rollback to savepoint s0");
      }

      const stats = await db.query("select public.dashboard_stats() s");
      assert(stats.rows[0].s.total_orders >= 1, "dashboard_stats returned zero for owner");

      await db.query("savepoint s1");
      try {
        await db.query("update public.orders set order_number = 'SK-HACK' where id = $1", [first.order_id]);
        throw new Error("order_number was changed");
      } catch (err) {
        assert(/permission denied|immutable/.test(err.message), err.message);
        await db.query("rollback to savepoint s1");
      }
    } finally {
      await db.query("rollback");
    }
  });
} finally {
  const del = await db.query("delete from public.orders where team_name like $1", [`${PREFIX}%`]);
  const left = await db.query("select count(*)::int n from public.orders");
  if (left.rows[0].n === 0) await db.query("alter sequence public.order_number_seq restart with 1");
  console.log(`\nCleaned up ${del.rowCount} test orders.`);
  await db.end();
}

console.log(`\n${passed} passed, ${failed} failed\n`);
process.exit(failed ? 1 : 0);
