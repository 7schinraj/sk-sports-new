// Marks an existing Supabase Auth user as the SK SPORTS owner.
// First create the user in Supabase → Authentication → Users → Add user.
//
//   npm run db:owner -- owner@example.com
import pg from "pg";

const email = process.argv[2]?.trim().toLowerCase();
if (!email || !email.includes("@")) {
  console.error("Usage: npm run db:owner -- owner@example.com");
  process.exit(1);
}

const db = new pg.Client({ connectionString: process.env.SUPABASE_DB_URL, ssl: { rejectUnauthorized: false } });
await db.connect();

try {
  const user = await db.query("select id from auth.users where lower(email) = $1", [email]);
  if (user.rowCount === 0) {
    console.error(`No Supabase user with email ${email}. Add it first in Authentication → Users.`);
    process.exitCode = 1;
  } else {
    const id = user.rows[0].id;
    const others = await db.query("select count(*)::int n from public.profiles where role = 'owner' and id <> $1", [id]);
    await db.query("insert into public.profiles (id, role) values ($1, 'owner') on conflict (id) do update set role = 'owner'", [id]);
    console.log(`${email} is now the owner.`);
    if (others.rows[0].n > 0) {
      console.warn(`Note: ${others.rows[0].n} other owner account(s) also exist. Remove extras from public.profiles if unintended.`);
    }
  }
} finally {
  await db.end();
}
