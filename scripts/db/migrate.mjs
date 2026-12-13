// Applies supabase/migrations/*.sql in filename order, each in its own transaction.
// Applied files are recorded in the private schema app_meta (not exposed by the Data API).
//
//   npm run db:migrate            apply pending migrations
//   npm run db:migrate -- --status  list applied / pending
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import pg from "pg";

const url = process.env.SUPABASE_DB_URL;
if (!url) {
  console.error("SUPABASE_DB_URL is missing. Add it to .env.local (Supabase → Connect → Session pooler).");
  process.exit(1);
}

const dir = path.resolve("supabase/migrations");
const files = (await readdir(dir)).filter((f) => f.endsWith(".sql")).sort();

const client = new pg.Client({ connectionString: url, ssl: { rejectUnauthorized: false } });
await client.connect();

try {
  await client.query(`
    create schema if not exists app_meta;
    revoke all on schema app_meta from public, anon, authenticated;
    create table if not exists app_meta.migrations (
      name text primary key,
      applied_at timestamptz not null default now()
    );
  `);

  const { rows } = await client.query("select name from app_meta.migrations");
  const applied = new Set(rows.map((r) => r.name));
  const pending = files.filter((f) => !applied.has(f));

  if (process.argv.includes("--status")) {
    for (const f of files) console.log(`${applied.has(f) ? "applied" : "pending"}  ${f}`);
    process.exit(0);
  }

  if (pending.length === 0) {
    console.log("Database is up to date.");
  }

  for (const file of pending) {
    const sql = await readFile(path.join(dir, file), "utf8");
    process.stdout.write(`Applying ${file} … `);
    try {
      await client.query("begin");
      await client.query(sql);
      await client.query("insert into app_meta.migrations (name) values ($1)", [file]);
      await client.query("commit");
      console.log("done");
    } catch (err) {
      await client.query("rollback");
      console.log("FAILED");
      console.error(err.message);
      process.exitCode = 1;
      break;
    }
  }
} finally {
  await client.end();
}
