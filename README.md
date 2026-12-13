# SK SPORTS — Jersey Order Management

Customers send their team's jersey order at `/order`. The owner manages orders at `/admin`.

**Stack:** Next.js 16 (App Router, TypeScript), Tailwind CSS 4, Supabase (Postgres + Auth), Zod, Vercel.

## Design

Follows `docs/STYLE_GUIDE.md` exactly: orange on white, hairline borders, pill controls, glass only on the chrome.

- Tokens: `src/styles/tokens.css` (values unchanged from the Style Guide). Use Tailwind utilities such as `bg-primary`, `text-primary-700`, `rounded-pill`, `rounded-card`, `shadow-glass`, `glass`.
- Fonts: system font stack only. No Google Fonts and no font files.
- Components: `src/components/ui/*`. Preview them at `/styleguide` (dev only).

## Setup

```powershell
npm install
```

Copy `.env.example` to `.env.local` and fill it in. `SUPABASE_SECRET_KEY` is server-only: never prefix it with `NEXT_PUBLIC_`.

```powershell
npm run dev
```

## Database (Supabase)

Schema lives in `supabase/migrations/`. Applied migrations are tracked in the private `app_meta.migrations` table.

| Table | What it holds |
|---|---|
| `orders` | One team order: order number `SK-YYMM-NNNN`, team, contact, mobile, status |
| `order_players` | Members of an order: name, jersey number, size, sleeve, description, position |
| `profiles` | The owner account (`role = 'owner'`) |

- RLS is on for every table. Public visitors can read or write nothing.
- Customer orders come in only through the `submit_order()` function. It is atomic and idempotent, rate-limited to 5 orders per IP per 10 minutes, and callable only with the server's secret key.
- The owner reads and edits through RLS (`is_owner()`). The `order_summaries` view and `dashboard_stats()` serve the admin list and stats.

Owner setup (one time): open `/admin/setup` (also linked from `/admin/login`), enter an email and password, and you are signed in as the owner. The screen locks itself once the owner exists, and the database allows only one owner. Also turn off **Allow new users to sign up** in Supabase → Authentication → Sign In / Providers → Email.

Alternative: create the user in Supabase → Authentication → Users, then run `npm run db:owner -- owner@example.com`.

## Storage (Cloudinary)

Customers can add an optional front and back photo of their T-shirt design on the Team step.

- `src/lib/storage/` is the one place for file storage: `shared.ts` (ids, image URLs, rules per upload kind), `server.ts` (signing, exists check, delete; server only) and `upload.ts` (browser upload with progress).
- Files go straight from the phone to Cloudinary using a signature from `POST /api/uploads/sign`. The server picks the file id and folder (`sk-sports/designs/<uuid>`), formats and size cap, so they can't be changed.
- Orders store only the file id. Before saving, the server checks that the file really exists.
- Env: `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` (server only) and `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`. Without them, the photo section is hidden.

## Scripts

- `npm run dev`: start the dev server
- `npm run build`: production build
- `npm run lint`: ESLint
- `npm run db:migrate`: apply pending migrations (`-- --status` lists them)
- `npm run db:test`: run the security and data-integrity checks against Supabase
- `npm run db:owner -- <email>`: mark an existing Auth user as the owner

## Deploy (GitHub → Vercel)

1. Push this repository to GitHub (`.env.local` is ignored and never pushed).
2. Vercel → **Add New → Project** → import the repository. Framework: **Next.js** (auto-detected). Leave the build command, output directory and root directory as they are.
3. Before the first deploy, open **Environment Variables** and add these for **Production** and **Preview** (copy the values from `.env.local`):

   | Name | Notes |
   | --- | --- |
   | `NEXT_PUBLIC_SUPABASE_URL` | public |
   | `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | public |
   | `NEXT_PUBLIC_SITE_URL` | your Vercel URL, e.g. `https://sk-sports.vercel.app` |
   | `SUPABASE_SECRET_KEY` | secret: server only |
   | `IP_HASH_SALT` | secret: any long random string |
   | `CLOUDINARY_CLOUD_NAME` | server only |
   | `CLOUDINARY_API_KEY` | server only |
   | `CLOUDINARY_API_SECRET` | secret: server only |
   | `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | public, same as the cloud name |
   | `NEXT_PUBLIC_WHATSAPP_NUMBER` | optional |

   Do **not** add `SUPABASE_DB_URL`: it is only for running migrations from your computer.
4. Deploy. If a required variable is missing, the build stops with a message naming it.
5. Open `https://<your-domain>/order` (customers) and `https://<your-domain>/admin/login` (owner). The owner account already exists in Supabase, so sign in with it.

Notes
- `vercel.json` runs the server functions in Seoul (`icn1`), next to the Supabase database (ap-northeast-2), so every database call stays fast.
- Database changes are not applied by Vercel. Run `npm run db:migrate` from your computer when a new migration is added.
- `/styleguide` pages are for local design checks and return 404 in production.
- Every push to `main` redeploys automatically; other branches get preview URLs.
