# Minimal Glass Style Guide (from Selvam Tex)

Tokens: see `design-system/project/tokens.json` and `frontend/src/shared/styles/tokens.css`.

A quiet, Apple-like mobile storefront: pure white pages, one orange accent, hairline borders, soft pill-shaped controls and **light glassmorphism only on the chrome** (bars, sheets, the hero card). The whole UI is built mobile-first at 390px with Tailwind 3 utilities that read the CSS variables in `tokens.json`. Use this book to rebuild the same look on a new site: keep the rules, swap the orange ramp for the new brand's.

## Principles

1. **White first.** The page is always `color-bg` (#fff). Separation comes from `color-border` hairlines and space, not grey backgrounds or heavy shadows.
2. **One accent.** `color-primary` is the only loud colour. One primary (filled orange) action per screen; everything else is white, tonal (`color-primary-50`) or text.
3. **Glass is chrome, not content.** Frosted glass is reserved for surfaces that float over moving content: app bar, bottom nav, sticky action bar, hero search card (and frosted panels in the admin). Never on product cards, form fields or table rows.
4. **Soft geometry.** Every control is a pill; cards use the 28px `radius-xl`; sheets and section cards use 16px `radius-2xl`.
5. **Motion answers the user.** The hero wave is the only ambient animation. Everything else moves because the user pressed something: press-scale, sheet slide-up, the fly-to-cart arc and cart bounce.
6. **Mobile app feel.** Sticky glass app bar on top, glass bottom nav at the bottom, bottom sheets instead of new pages, 44px+ touch targets, safe-area padding.

## Content fundamentals

- **Voice:** plain, warm, customer's point of view, second person ("Your cart is empty", "Sign in with your mobile number to view past orders"). No marketing filler, no "Elevate your…".
- **Headlines:** short and concrete — "Comfort nighties, directly to you." Section headers name the thing: "Latest Models", "Delivery Address", "My Orders".
- **Buttons:** 1–3 words, verb first: "Add to Cart", "Buy Now", "Apply Filters", "Place order", "Save Details", "Browse Catalogue". The live site Title-Cases buttons; the project rules ask for sentence case ("Add to cart") — use **sentence case** on the new site and keep the same word for the same action everywhere.
- **Empty states:** one title, one line, one action — "Your cart is empty" / "Explore our collection…" / "Browse Catalogue".
- **Errors:** say what to do — "Enter a valid 10-digit mobile number.", "Please enter your complete address (Door No, Street/Area, Town & Pincode)."
- **Toasts:** under 8 words — "Profile updated successfully!", "Logged out.", "Dashboard data refreshed". Exclamation marks only for real success.
- **Money:** `₹1,299` — rupee sign, Indian grouping (`toLocaleString("en-IN")`), no decimals, always `tabular-nums`.
- **Phone:** shown as `+91 98765 43210`; the +91 is a fixed prefix inside the input.
- **Casing:** the live UI uses UPPERCASE `overline` labels ("SELECT SIZE", "TOTAL PRICE", table headers). The project rules forbid ALL-CAPS labels; on the new site prefer sentence-case labels in `footnote` 600 and keep uppercase only for admin table headers.
- **Emoji:** none in UI copy (two 💡 helper lines in the live cart/admin are exceptions to remove).

## Colour

- Page `color-bg`; cards and inputs `color-surface` with a 1px `color-border`; quiet fills `color-surface-alt`.
- Text `color-text`; secondary `color-text-muted`; placeholders and non-essential hints `color-text-subtle` (3.6:1 — never for information the user needs).
- **Orange fills** use `color-primary` (= `color-primary-600`) with `color-on-primary` text; hover `color-primary-hover` (= 700). White on 600 is 3.56:1 — keep labels on orange fills semibold and 15px+, or bold 19px+ for strict AA.
- **Orange text** is always `color-primary-700` (5.2:1 on white). Never 500/600 for text.
- **Tonal selected state:** `color-primary-50` fill + `color-primary-600` border + `color-primary-700` text (chips, size selectors, active filter trigger).
- **Status** pills pair a 100 fill with an 800 text: Placed `amber-100`/`amber-800`, Confirmed `blue-100`/`blue-800`, Delivered `emerald-100`/`emerald-800`, Cancelled `red-100`/`red-800` (+ the 200 as border in the admin). Every status also carries its word and an icon (Clock, CheckCircle, XCircle).
- **Stock:** in stock `emerald-50`/`emerald-700`/`emerald-200`; low `color-primary-50`/`color-primary-700`/`color-primary-200`; out `red-50`/`color-danger`/`red-200`.
- **WhatsApp actions** are solid `emerald-600` (hover `emerald-700`) — the only green buttons.
- **Admin canvas** is `admin-canvas` (#fbfbfc) so its frosted white panels read; the storefront never uses it.
- Rebranding: replace `color-primary-50…700` with the new brand's 50–700 ramp, keep 600 for fills and 700 for text, and recompute the rgba in `shadow-glass` (from 700) and `shadow-primary` (from 600).

## Typography

- One family: `font-sans` (SF Pro on Apple, then Inter, Segoe UI, Roboto, Noto Sans Tamil). The live site ships no font file — on the new site self-host Inter (variable WOFF2) so Android and Windows match.
- Weights 400 / 500 / 600 / 700 only (800 appears once, on the NEW badge). No italics.
- Titles use `-0.025em` tracking (Tailwind `tracking-tight`): `hero-title`, `page-title`, `sheet-title`, `price-*`, `wordmark`.
- Reading sizes are small and dense: `body` 15px, `footnote` 13px muted for secondary lines, `caption` 12px for meta, `micro` 11px for badges.
- Inputs are `body-input` 16px on mobile (14–15px is tolerated only in admin/desktop forms).
- Every number that changes — prices, counts, quantities — is `tabular-nums`.
- Truncate rather than wrap names in tight places: product name `line-clamp-1`, cart name `truncate`, admin address `line-clamp-2`.

## Spacing & layout

- 4px grid with Tailwind half-steps (`space-1-5`, `space-2-5`, `space-3-5`) — the half-steps are part of the look (product grid `gap-3.5`, table cells `p-3.5`).
- Page gutter `page-gutter` 16px (`px-4`); admin pages `p-4 sm:p-8`.
- Containers: `container-content` (576px, `max-w-xl`) for product, cart, orders and account; `container-catalog` (1024px) for the Home grid; `container-admin` (1280px).
- Product grid: 2 columns → 3 at `sm` → 4 at `lg`, `gap-3.5`.
- Vertical rhythm: page sections `space-y-5`, lists `space-y-3`/`space-y-3.5`, form fields `space-y-4`, label→input `space-y-1`.
- Fixed chrome: `app-bar-h` 52px on top; `bottom-nav-h` 64px at the bottom plus `env(safe-area-inset-bottom)`; sticky action bars sit at `bottom: var(--bottom-nav-h)`. Every page pads its bottom by the nav height + 32px (or +80px with a sticky bar) so content never hides.
- Breakpoints are Tailwind defaults: sheets become centred dialogs at `sm` (640px); the admin sidebar docks at `lg` (1024px).

## Shape (radius)

The config overrides Tailwind's radius names, which produces the signature look:

| Tailwind class | Token | Renders on | Result |
|---|---|---|---|
| `rounded-full` | `radius-full` | pills, badges, avatars, round icon buttons | pill / circle |
| `rounded-xl` | `radius-xl` 28px | product cards, tiles, accordions, admin cards, textareas, dropdown panel; **also** every 40–48px button, input, select and chip | soft 28px cards; controls become full pills |
| `rounded-2xl` | `radius-2xl` 16px | bottom sheets, dialogs, cart/order/account cards | calmer 16px |
| `rounded-lg` | `radius-lg` 20px | thumbnails, cart images, steppers, small notices, 32px icon buttons | rounded thumbs; small controls become circles |
| `rounded-md` / `rounded` | `radius-md` / `radius` 14px | photo tags, stock pills, skeleton bars | pills at their size |

Rule for new work: **controls and tags are pills, media and content cards are 28px, sheets and section cards are 16px, thumbnails are 20px.** Give these their own names in the new codebase (see Tailwind notes) so `rounded-xl` > `rounded-2xl` never confuses anyone.

## Borders

- 1px `color-border` everywhere; the global base rule sets it on `*`, so `border`, `border-b`, `divide-y` need no colour class.
- Hairlines separate header/body/footer inside sheets and cards (`border-b`, `border-t`), and stack sections on the product page (`pt-2 border-t`).
- Selected = border turns `color-primary-600`; hover on selectable chips = `color-primary-300`/`-400`.
- The live code writes `border-border/40…/80` for lighter hairlines; those classes do not compile (see Tailwind notes), so every hairline actually renders at full `color-border`. Match that, or enable alpha and use one deliberate lighter step.
- Dashed 2px `color-border` (hover `color-primary-400`) only for the photo dropzone.

## Elevation

Flat by default. Resting cards have a hairline and no shadow (`shadow-xs` in the code compiles to nothing).

- `shadow-sm` — chips, select trigger, content cards.
- `shadow-md` — product-card hover, hero search card, floating arrow buttons.
- `shadow-glass` — under glass chrome; tinted with the brand so it reads warm, not grey.
- `shadow-primary` — under full-width orange buttons only. It is the one coloured glow in the UI.
- `shadow-lg` / `shadow-xl` / `shadow-2xl` — dropdown, sheet, admin dialog. `shadow-modal` for the frosted admin modal.

## Glassmorphism

The `.glass` recipe (global class):

```css
.glass {
  background: var(--glass-bg);                 /* white 72% */
  backdrop-filter: blur(var(--glass-blur)) saturate(var(--glass-saturate)); /* 20px, 180% */
  border: 1px solid var(--glass-border);       /* white 65% */
  box-shadow: var(--shadow-glass);
}
@supports not (backdrop-filter: blur(1px)) { .glass { background: var(--glass-bg-solid); } }
@media (prefers-reduced-transparency: reduce) { .glass { background: var(--glass-bg-solid); backdrop-filter: none; } }
```

Tiers, from strongest to lightest:

| Tier | Recipe | Where |
|---|---|---|
| Chrome glass | `.glass` + hairline on the content side (`border-b` / `border-t`) | app bar, bottom nav, sticky action bars, hero search card (`rounded-xl` + `shadow-md` + `border-white/80`) |
| Frosted panel (admin) | `frost-panel` + `frost-xl` (sidebar) · `frost-header` + `frost-md` (header) · `frost-panel` + `frost-sm` (metric cards, toolbars) | admin console over `admin-canvas` |
| Frosted dialog | `frost-modal` + `frost-xl`, `modal-border` edge, `shadow-modal`, `radius-2xl` | admin order modal |
| Photo chips | light `frost-panel` / `frost-tag` or dark `photo-chip-dark(-strong)`, always `frost-sm` | buttons and labels sitting on product photos |
| Scrim | `scrim` + `frost-sm` | behind every sheet and dialog |

Rules:
- Glass needs colour behind it: the wave, photos or scrolling content. On plain white it should look like white — that is correct.
- At most three glass surfaces visible at once (app bar + sticky bar + bottom nav is the maximum).
- Never glass on product cards, list rows, inputs or table bodies (readability and low-end Android performance).
- Always ship the solid fallbacks above.

## Imagery

- Product photos are portrait: **3:4** on cards and admin tiles, **4:5** on the product page, `object-cover object-top` so the neckline is never cropped.
- Image wells are `color-surface-alt` while loading; `loading="lazy"` on grids.
- Thumbnails 56px wide (`w-14`), cart images 80×96, table images 44×56, modal items 48×56 — all `radius-lg` with a hairline.
- No stock people, no illustrations; the logo mark and the orange wave are the only graphics.

## Motion

- **Press:** small controls `active:scale-95`; full-width buttons and cards `active:scale-[0.98]`. Transitions are Tailwind's default 150ms (`dur-fast`).
- **Hover (pointer only):** product photo `scale-105` over `dur-image-zoom` ease-out; name turns `color-primary-700`; card gains `shadow-md`. Never rely on hover for meaning.
- **Enter:** bottom sheets `slide-in-from-bottom-6` over `dur-sheet`; dialogs and lightbox `fade-in` (+ `zoom-in-95`) over `dur-modal`; dropdown `fade-in zoom-in-95` over `dur-dropdown`; chevrons rotate 180° over `dur-chevron`.
- **Hero wave:** three SVG layers in `color-primary-200/300/400` at `wave-opacity-*`, translating −50% on loops of `wave-speed-back/mid/front` (28s/20s/14s), fading to white at the bottom. Transform-only, GPU, stops under reduced motion.
- **Fly to cart:** the product image lifts off along a cubic Bézier arc to the cart icon in `dur-fly` (`ease-fly`), shrinking to 8%, tilting ±12–22°, its corners morphing to a circle and its shadow from `shadow-fly` to an orange glow. On landing the cart icon bounces (`scale 1→1.35→.88→1.15→.98→1`, `rotate 0→-12→10→-5→2→0`, `dur-bounce`), the badge pops and flashes `color-primary-500`, and an orange ripple expands.
- **Loading:** skeletons shaped like the content with `animate-pulse`; inline spinners are a 16–20px ring `border-2 border-white border-t-transparent animate-spin` inside the button.
- `prefers-reduced-motion`: no wave, no flight (the item is added instantly), no bounce.

## States

| State | Treatment |
|---|---|
| Hover | fills step one shade (`primary` → `primary-hover`, white → `color-surface-alt`); text links underline; muted text → `color-text` |
| Pressed | `scale-95` / `scale-[0.98]` |
| Focus (inputs) | border → `color-primary-600`; grouped inputs add `ring-1 ring-primary-600` |
| Selected | tonal: `color-primary-50` + `color-primary-600` border + `color-primary-700` 600 text; or filled `color-primary` for category pills and admin nav |
| Disabled | `opacity-disabled` (0.5), 0.6 while submitting; label swaps to spinner + "Creating Order…" |
| Error | border and ring `color-danger`, 12px `color-danger` message with AlertCircle; banner `red-50`/`red-200` |
| New / attention | `animate-pulse` badge (admin only) |

Keyboard focus: the live site removes outlines (`focus:outline-none`) and only colours borders. On the new site add a visible focus ring — 2px `color-primary-600` with 2px offset (3:1+ on white).

## Iconography

- **lucide-react** only, outline style, default stroke 2 (bottom nav: 1.75 inactive, 2.2 active; back chevron 1.75).
- Sizes: 12px (`w-3`, inside badges), 14px (`w-3.5`, in pills and small buttons), **16px** (`w-4`, in buttons and rows — the default), **20px** (`w-5`, nav, app bar, close buttons), 24–32px for empty-state circles, 40px for empty admin tables and the dropzone.
- Icons inherit text colour; accent icons inside info rows and tiles use `text-primary`.
- Icon + label gap: `gap-1.5` in buttons and pills, `gap-2`–`gap-3` in nav rows.
- Meanings used: Home, Search, ShoppingBag (cart), ClipboardList (orders), User, SlidersHorizontal (filters), Sparkles (eyebrow), Check, X, ChevronDown, ArrowLeft/ArrowRight, Maximize2 (zoom), ShieldCheck / Truck / RotateCcw (value tiles), MapPin (address), Phone, MessageSquare (WhatsApp), Trash2, Plus/Minus, Clock / CheckCircle / XCircle (status), AlertCircle (errors), Upload, Star (cover), Eye, Edit2, RefreshCw, BellRing, LogIn/LogOut, Package, BarChart3, LayoutDashboard, ExternalLink, Menu.
- The logo mark is the only brand graphic: `assets/Logos/logo-mark.svg` — a 28%-radius rounded square with a `color-primary-400` → `color-primary-600` gradient and a white "ST" monogram. 28px in the app bar (`rounded-md shadow-sm`), 32px in the admin sidebar.

## Accessibility

- Touch targets ≥ 44×44px (bottom-nav items `min-w-[56px] min-h-[44px]`).
- Inputs 16px text, 44–48px tall; labels sit above inputs in `footnote` 500.
- Icon-only buttons carry `aria-label` ("Go back", "Zoom image", "Close").
- Respect `prefers-reduced-motion` and `prefers-reduced-transparency`.
- Known source contrast gaps to fix on the new site: white on `color-primary-600` and on `emerald-600` at 13–15px; `color-text-subtle` for anything informative; no visible keyboard focus.

# Page layouts

Templates the live site is built from. Reuse them on the new site; swap the content, keep the skeleton, spacing and chrome.

## Storefront shell

```
┌ AppBar (glass, sticky top, 52px) ─────────────────┐
│ page content (flex-1)                              │
│   …bottom padding = bottom-nav-h + 32px            │
│ StickyActionBar (glass, fixed above the nav) opt.  │
└ BottomNav (glass, fixed bottom, 64px + safe area) ─┘
  + one global BottomSheet (auth) mounted at the root
```

```html
<div class="min-h-screen bg-bg text-text flex flex-col">
  <header class="sticky top-0 z-[var(--z-nav)] h-[var(--app-bar-h)] glass border-b px-4 flex items-center justify-between">…</header>
  <div class="flex-1"><!-- route --></div>
  <nav class="fixed bottom-0 inset-x-0 z-[var(--z-nav)] h-[var(--bottom-nav-h)] glass border-t pb-[var(--safe-bottom)] flex items-center justify-around px-2">…</nav>
</div>
```

- Glass count: app bar + bottom nav (+ sticky bar) = the maximum of three.
- The fly-to-cart overlay is a fixed, pointer-events-none layer at `z-fly` provided around the whole shell.

## Home (catalogue)

1. **WaveHero** — white block, `pt-4 pb-8`, min-height 200px (260px at md), three wave layers, content `max-w-xl mx-auto px-4`:
   eyebrow pill → `hero-title` (centred) → one `footnote` muted line → glass search card.
2. **Filter row** — `py-3 border-b`: horizontally scrolling category pills (`gap-2 overflow-x-auto`, hide the scrollbar) + Filters trigger on the right (`flex-shrink-0`).
3. **Section header** — `pt-4 pb-3`: `sheet-title` left ("Latest Models"), `caption` 500 muted count right ("24 models").
4. **Grid** — `grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5` of ProductCards inside `max-w-5xl px-4`.
5. States: six skeleton cards while loading; EmptyState with "Clear all filters"; one-line error.
6. FilterSheet opens from the trigger.

## Product detail

1. Sticky sub-header (not glass): white, `px-4 py-3 border-b sticky top-0 z-20` — Back (ArrowLeft + "Back", muted) left, category as `overline` 12px muted right.
2. Body `max-w-xl mx-auto px-4 pt-4 space-y-5`:
   - Gallery (4:5 image, angle chip, zoom button, arrows, thumbnail strip).
   - Name `page-title` (`leading-snug`), price row `price-display` + `footnote` muted note, stock pill.
   - Size selector, colour selector — each block `space-y-2 pt-2 border-t` with an overline label and "Selected: **XL**" on the right.
   - Three InfoTiles (`grid-cols-3 gap-2 pt-3 border-t`).
   - Accordion "Fabric & Care Details" (collapsed by default).
3. StickyActionBar: `bar-label` "Total price" + `price-bar`, then outline "Add to Cart" + primary "Buy Now", both `flex-1 h-12`.
4. Page bottom padding: nav height + 80px.
5. Lightbox over everything on image tap.

## Cart / checkout

`max-w-xl mx-auto px-4 py-5 pb-36 space-y-5`

1. Header row `border-b pb-3`: `page-title` + `footnote` muted count; destructive text link "Clear Cart" right.
2. Cart line cards `space-y-3`.
3. Delivery address card (`radius-2xl p-4 sm:p-5 space-y-3 shadow-sm`): icon tile + title + `micro` muted subline; "Mandatory *" tag; textarea; helper or error line; "Ordering as" row.
4. Order summary card (SummaryRows).
5. Trust notice (orange tonal).
6. StickyActionBar: "Total to pay" + primary "Confirm & Place Order" (`max-w-xs flex-1`), spinner + "Creating Order…" while submitting.
7. Empty cart → EmptyState with a full-width primary "Browse Catalogue".

## Order placed (success)

`max-w-md mx-auto px-4 py-12 text-center space-y-6`: 64px `emerald-100` circle with a 36px CheckCircle (zoom-in), "Order Confirmed" emerald tag, `page-title`-size "Order #…", muted thank-you line, delivery card (MapPin row, Total payable row, emerald notice), then stacked actions: WhatsApp (emerald, h-12), secondary "View My Orders" (h-11), text link "Continue Shopping".

## Orders list

`max-w-xl mx-auto px-4 py-5 pb-28 space-y-4`: title block with `border-b pb-3`; order cards (`radius-2xl p-4 shadow-sm space-y-3`): header row (order number `card-title` + `micro` date | status pill), item rows (name 600 + `caption` meta | amount), footer `border-t pt-2` (`bar-label` "Grand total" + `price-card` | small WhatsApp button). Signed-out → EmptyState with a primary "Sign In".

## Account

`max-w-xl mx-auto px-4 py-6 pb-24`: optional staff banner (orange tonal, `radius-xl p-4`, small primary "Dashboard"); profile card (48px initial avatar, `title-sm` name, phone row; outline "Sign Out" that turns danger on hover); form card "Delivery Details" (Full name input, address textarea, primary "Save Details" h-11). Signed-out → 64px `color-primary-50` avatar circle, title, one line, full-width primary.

## Admin shell (desktop-first)

```
┌ Sidebar 256px (frosted, sticky; drawer < lg) ┬ Header 64px (frosted, sticky) ─────┐
│ brand row (logo 32 + name + ADMIN CONSOLE ●) │ title + unreviewed chip │ refresh │ live │
│ nav items (h-11 pills, active = orange)      ├────────────────────────────────────┤
│                                              │ main p-4 sm:p-8 max-w-7xl space-y-6 │
│ footer: Live website link · user card        │  metric cards (2 → 4 cols)          │
└──────────────────────────────────────────────┴  toolbar card · table / form        ┘
```

- Page background `admin-canvas`; panels `frost-panel` with `frost-sm`, `radius-xl`, hairline.
- Mobile: a Menu icon button opens the sidebar as a drawer (`-translate-x-full` → `translate-x-0`, 300ms) over a `scrim`.

## Admin list view

Toolbar card (`flex flex-col md:flex-row md:items-center justify-between gap-3 p-4`): search field with leading icon (`max-w-sm`) + one or two Selects (`sm:w-64`/`sm:w-52`) + count text or a primary "Add New …" (h-11). Below it the Table card, or a centred loading / empty card (`p-12 text-center`). Row click opens the detail Modal.

## Admin form

One white card `radius-xl p-5 sm:p-8 space-y-6`: title + muted subline, then `grid grid-cols-1 lg:grid-cols-2 gap-6` — fields on the left (inputs h-11, two-up rows `grid-cols-1 sm:grid-cols-2 gap-3`), dropzone + tip notice + full-width primary submit on the right.

# Components (exact Tailwind recipes from the live code)

> Radius note: in this config `rounded-xl` = 28px (controls render as pills), `rounded-2xl` = 16px, `rounded-lg` = 20px, `rounded-md`/`rounded` = 14px.

## Buttons
| Variant | Classes |
|---|---|
| Primary lg (full width) | `w-full h-12 bg-primary hover:bg-primary-hover active:scale-[0.98] text-white font-semibold text-[15px] rounded-xl flex items-center justify-center gap-2 shadow-primary transition-all disabled:opacity-60` |
| Primary md | same with `h-11 text-[14px] shadow-sm` |
| Primary sm | `px-4 py-2 bg-primary text-white text-[13px] font-semibold rounded-xl hover:bg-primary-hover shadow-sm` |
| Outline primary | `h-12 rounded-xl border border-primary text-primary-700 hover:bg-primary-50 active:scale-95 font-semibold text-[14px]` |
| Secondary | `h-11 bg-white hover:bg-surface-alt text-text border border-border font-semibold text-[14px] rounded-xl` |
| Tonal pill | `h-8 px-3 rounded-full bg-primary-50 text-primary-700 hover:bg-primary-100 text-[12px] font-semibold` |
| Text link | `text-[13px] text-primary-700 font-medium hover:underline` |
| Destructive soft | `px-3.5 py-2 bg-red-50 text-danger hover:bg-red-100 border border-red-200 text-[13px] font-semibold rounded-xl` |
| WhatsApp / success | `h-12 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-[14px] rounded-xl shadow-sm` |
| Info (admin confirm) | `px-2.5 py-1 bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-semibold rounded-lg` |
| Loading | replace label with `<span class="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin">` + "Creating Order…" |

Icon left/right `w-4 h-4`, gap `gap-1.5`/`gap-2`. One primary per screen.

## Icon buttons
- Ghost round: `w-9 h-9 rounded-full flex items-center justify-center hover:bg-surface-alt active:scale-95` (icon `w-5 h-5`)
- Close: `w-8 h-8 rounded-full hover:bg-surface-alt text-text-muted`
- On photo (glass): `w-9 h-9 rounded-full bg-white/80 hover:bg-white backdrop-blur-sm shadow-sm`
- Admin bordered: `w-8 h-8 rounded-lg border border-border bg-white text-text-muted hover:text-text hover:bg-surface-alt`

## Inputs
- Label: `text-[13px] font-medium text-text block` · required `*` in `text-primary-700` · optional hint `text-[11px] text-text-subtle`
- Text input: `w-full h-11 px-3 rounded-xl border border-border bg-white text-[15px] focus:outline-none focus:border-primary-600`
- Input group (phone): wrapper `flex items-center rounded-xl border px-3 h-12 bg-white border-border focus-within:border-primary-600 focus-within:ring-1 focus-within:ring-primary-600`; prefix `+91` `text-[15px] font-medium text-text-muted mr-2 border-r border-border pr-2.5`; input `w-full bg-transparent text-[16px] placeholder:text-text-subtle focus:outline-none`; trailing icon `w-4 h-4 text-text-muted ml-2`
- Error: `border-danger ring-1 ring-danger` + `<p class="text-[12px] font-medium text-danger flex items-center gap-1 mt-1 pl-1">` with AlertCircle 14px
- Textarea: `w-full p-3 rounded-xl border border-border bg-white text-[15px] focus:border-primary-600 resize-none` (rows 3)
- Admin search: icon `absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4`, input `h-11 pl-9 pr-3 rounded-xl border bg-white text-[13px]`
- Hero search (glass): `glass rounded-xl p-2.5 flex items-center gap-3 shadow-md border border-white/80`, input `bg-transparent text-[15px]`

## Select (CustomSelect)
- Trigger: `w-full h-11 px-3.5 bg-white border border-border rounded-xl text-[14px] flex items-center justify-between shadow-sm hover:border-primary-400 focus:border-primary-600`; chevron `w-4 h-4 text-text-muted transition-transform duration-200` (`rotate-180` open)
- Menu: `absolute top-[calc(100%+4px)] inset-x-0 z-50 bg-white border border-border rounded-xl shadow-lg p-1 max-h-60 overflow-y-auto animate-in fade-in zoom-in-95 duration-150`
- Option: `w-full px-3 py-2 text-[13px] rounded-lg` · selected `bg-primary-50 text-primary-700 font-semibold` + Check · idle `hover:bg-surface-alt`

## Chips & selection
- Category pill: `px-3.5 py-1.5 rounded-full text-[13px] font-medium whitespace-nowrap active:scale-95` · active `bg-primary text-white shadow-sm` · idle `bg-surface-alt text-text-muted hover:text-text`
- Option chip (filters): `py-1.5 px-3.5 rounded-xl text-[13px] font-medium border` · selected `border-primary-600 bg-primary-50 text-primary-700 font-semibold` · idle `border-border bg-white text-text hover:border-primary-300`
- Size/colour selector: same with `h-10 px-4 text-[14px]` (+ `shadow-sm` when selected)
- Filter trigger: `px-3 py-1.5 rounded-full border text-[13px] font-medium` + count dot `w-4 h-4 rounded-full bg-primary text-white text-[10px] font-bold`
- Toggle: track `w-12 h-6 rounded-full p-0.5 flex` on `bg-primary justify-end` / off `bg-neutral-300 justify-start`; knob `w-5 h-5 rounded-full bg-white shadow-sm`
- Quantity stepper (cart): `flex items-center border border-border rounded-lg bg-surface-alt overflow-hidden`, buttons `w-7 h-7 hover:bg-neutral-200`, value `w-8 text-center text-[13px] font-semibold`

## Badges
- Count badge: `absolute -top-1 -right-1 bg-primary text-white text-[11px] font-bold min-w-[18px] h-[18px] rounded-full tabular-nums shadow-md` (99+)
- Eyebrow: `inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-100/80 text-primary-700 text-[12px] font-semibold` + Sparkles
- Status pill: `px-2.5 py-1 rounded-full text-[11px] font-bold flex items-center gap-1` + Placed `bg-amber-100 text-amber-800` · Confirmed `bg-blue-100 text-blue-800` · Delivered `bg-emerald-100 text-emerald-800` · Cancelled `bg-red-100 text-red-800` (admin adds `border` with the 200 shade)
- Stock pill: `inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[12px] font-semibold border` + in `bg-emerald-50 text-emerald-700 border-emerald-200` · low `bg-orange-50 text-orange-700 border-orange-200` · out `bg-red-50 text-danger border-red-200`
- Tag: `text-[11px] font-bold text-primary-700 bg-orange-50 px-2 py-0.5 rounded-full border border-orange-200`
- NEW (admin): `px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-primary text-white animate-pulse`
- On photo: out of stock `bg-black/75 text-white backdrop-blur-sm` · low `bg-orange-500 text-white` · category `rounded-md bg-white/90 text-[10px] font-medium` · angle `bg-black/60 text-white text-[12px]`

## Cards
- Product card: `group flex flex-col bg-surface rounded-xl border border-border overflow-hidden hover:shadow-md active:scale-[0.98] transition-all`; image well `aspect-[3/4] bg-surface-alt`, img `object-cover object-top group-hover:scale-105 duration-500`; body `p-3 gap-1`; name `text-[15px] font-medium line-clamp-1 group-hover:text-primary-700`; price `text-[16px] font-bold tracking-tight tabular-nums`; sizes `text-[11px] text-text-muted`. No buttons, no description.
- Content card: `bg-surface rounded-2xl border border-border p-4 sm:p-5 space-y-3 shadow-sm`
- List row (cart line): `flex items-center gap-3.5 bg-surface rounded-xl border border-border p-3`, image `w-20 h-24 rounded-lg object-cover`
- Info tile: `p-3 bg-surface-alt rounded-xl flex flex-col items-center text-center` (icon `w-5 h-5 text-primary`, title 11px bold, sub 10px muted)
- Metric card (admin): `bg-white/80 backdrop-blur-sm rounded-xl border border-border p-4` · label 12px medium muted · value `text-[22px] font-bold tabular-nums` · sub 11px subtle
- Notice: tonal `p-3 bg-orange-50/60 rounded-xl border border-orange-200/60 text-primary-700 text-[12px]` + ShieldCheck · error `p-3 bg-red-50 border border-red-200 rounded-lg text-danger text-[14px]` · success `bg-emerald-50/70 text-emerald-700 text-[11px] p-2 rounded-lg`
- Summary rows: rows `flex justify-between text-text-muted text-[14px]`, total `pt-2 border-t text-[16px] font-bold` with amount `text-primary-700 tabular-nums`
- Accordion: `border border-border rounded-xl overflow-hidden bg-white`; trigger `w-full p-4 flex justify-between font-semibold text-[14px]`; body `p-4 pt-0 text-[13px] text-text-muted leading-relaxed`
- Avatar: `w-8 h-8` (bar) / `w-12 h-12` (profile) `rounded-full bg-primary-50 text-primary-700 font-bold` initial

## Gallery & media
- Main: `relative aspect-[4/5] bg-surface-alt rounded-xl overflow-hidden border border-border`; arrows `w-8 h-8 rounded-full bg-white/80 backdrop-blur-sm shadow-md`; zoom top-right; angle chip bottom-left
- Thumbs: `w-14 rounded-lg border-2` · active `border-primary-600 ring-2 ring-primary-200` · idle `border-border opacity-70`
- Lightbox: `fixed inset-0 z-50 bg-black/95 p-4 animate-in fade-in duration-200`, close `bg-white/20`
- Dropzone: `border-2 border-dashed border-border hover:border-primary-400 rounded-xl p-8 text-center` + Upload `w-10 h-10 text-primary`

## Navigation
- AppBar: `sticky top-0 z-[var(--z-nav)] h-[var(--app-bar-h)] glass border-b px-4 flex items-center justify-between`; logo `w-7 h-7 rounded-md shadow-sm` + wordmark `font-semibold text-[17px] tracking-tight`; right: cart button, Sign in pill / avatar
- BottomNav: `fixed bottom-0 inset-x-0 z-[var(--z-nav)] h-[var(--bottom-nav-h)] glass border-t pb-[var(--safe-bottom)] flex justify-around px-2`; item `flex flex-col items-center min-w-[56px] min-h-[44px] active:scale-95`; active `text-primary-700 font-semibold` (stroke 2.2) idle `text-text-muted` (1.75); icon `w-5 h-5`; label `text-[11px] mt-1 tracking-tight`
- Sticky action bar: `fixed bottom-[var(--bottom-nav-h)] inset-x-0 z-[var(--z-nav)] glass border-t p-3`; inner `max-w-xl mx-auto flex justify-between gap-3`; label `text-[11px] uppercase font-semibold text-text-muted` + price `text-[20px] font-bold tabular-nums`
- Sub-header: `px-4 py-3 border-b bg-white sticky top-0 z-20` (Back link muted 14px)
- Admin sidebar: `w-64 h-screen sticky bg-white/80 backdrop-blur-xl border-r shadow-[4px_0_24px_rgba(0,0,0,0.02)]`; nav item `w-full h-11 px-3.5 rounded-xl text-[14px] font-medium flex items-center gap-3` · active `bg-primary text-white font-semibold` · idle `text-text-muted hover:bg-neutral-100/70`
- Admin header: `sticky top-0 z-20 h-16 bg-white/75 backdrop-blur-md border-b px-4 sm:px-8`
- Tabs (modal): bar `bg-surface-alt border-b px-4 flex gap-1.5 pt-1.5`; tab `py-2 px-3 text-[13px] font-semibold border-b-2` · active `border-primary text-primary-700 bg-white rounded-t-lg` · idle `border-transparent text-text-muted`

## Overlays
- Scrim: `fixed inset-0 bg-black/40 backdrop-blur-sm`
- Bottom sheet → dialog: wrapper `fixed inset-0 z-[var(--z-sheet)] flex items-end sm:items-center justify-center sm:p-4`; panel `relative w-full sm:max-w-md bg-surface rounded-t-2xl sm:rounded-2xl max-h-[85vh] flex flex-col shadow-xl border border-border overflow-hidden animate-in slide-in-from-bottom-6 duration-300`; header `px-5 py-4 border-b` (title 18–19px bold); body `p-5 overflow-y-auto space-y-5`; footer `p-4 border-t` with full-width primary
- Admin glass modal: `bg-white/95 backdrop-blur-xl border border-white/60 shadow-[0_16px_48px_rgba(0,0,0,0.12)] rounded-2xl max-w-2xl max-h-[90vh]`
- Toast (sonner, top-center): `radius-md`, white surface, 1px border, 15px text, ≤8 words

## Table (admin)
- Wrapper `bg-white rounded-xl border border-border overflow-hidden`; head row `bg-surface-alt border-b text-[12px] uppercase tracking-wider text-text-muted font-bold`, cells `p-3.5` (first `pl-5`, last `pr-5 text-right`); body `divide-y text-[13px]`; row `hover:bg-neutral-50/70 cursor-pointer`; unread row `bg-amber-50/50 border-l-4 border-l-primary`

## Feedback
- Skeleton card: `bg-surface rounded-2xl border p-2.5 animate-pulse` with `aspect-[3/4] bg-surface-alt rounded-xl` + bars `h-4 bg-surface-alt rounded`
- Empty state: `py-16 text-center max-w-sm mx-auto flex flex-col items-center`; icon circle `w-14 h-14 rounded-full bg-surface-alt text-text-muted`; title 17px semibold; line 13px muted `mt-1 mb-5`; one primary sm button
- Error: one muted 15px line, centred `py-16`

## WaveHero
Container `relative overflow-hidden bg-white pt-4 pb-8 min-h-[200px] md:min-h-[260px] flex flex-col justify-end`. Three `<svg class="wave-layer" viewBox="0 0 1440 200" preserveAspectRatio="none">`:
1. `opacity-40` 28s fill primary-200 `M0,120 C240,60 480,180 720,120 C960,60 1200,180 1440,120 L1440,200 L0,200 Z`
2. `opacity-60` 20s fill primary-300 `M0,100 C180,40 540,160 720,100 C900,40 1260,160 1440,100 L1440,200 L0,200 Z`
3. `opacity-75` 14s fill primary-400 `M0,140 C360,80 720,180 1080,110 C1260,75 1380,130 1440,140 L1440,200 L0,200 Z`
Then `absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-white`. CSS: `.wave-layer{position:absolute;left:0;bottom:0;width:200%;height:100%;animation:wave-x var(--wave-speed,20s) linear infinite}` `@keyframes wave-x{to{transform:translate3d(-50%,0,0)}}`.

# Rebuilding in Tailwind — fix these on the new site
1. **Radius names are inverted** (`rounded-xl` 28px > `rounded-2xl` 16px). Keep the values but add semantic names: `rounded-pill`, `rounded-card` (28), `rounded-sheet` (16), `rounded-thumb` (20).
2. **`shadow-xs` does not exist in Tailwind 3** — renders nothing (used ~25×). Define `--shadow-xs: 0 1px 2px rgba(0,0,0,.03)` or drop it.
3. **Opacity modifiers on token colours don't compile** (`border-border/60`, `bg-surface-alt/70`, `bg-primary/25`…): hairlines render full strength, `/70` fills render transparent, the cart ripple is invisible. Define colours as RGB channels: `--color-border-rgb: 229 229 234;` and in Tailwind `border: "rgb(var(--color-border-rgb) / <alpha-value>)"`.
4. `no-scrollbar`, `py-0.2`, `h-18` are undefined — add `.no-scrollbar::-webkit-scrollbar{display:none}.no-scrollbar{scrollbar-width:none}` and use real steps.
5. Inter is in the stack but never loaded — self-host Inter variable WOFF2.
6. Status colours are raw Tailwind palette (`emerald/amber/blue/red/orange`) and `#FBFBFC` — move them into tokens.
7. Build Button, Chip, Badge, Card, Input once with `class-variance-authority` (the chip string is duplicated 8× in FilterSheet).
8. Use Radix Dialog / Vaul Drawer for sheets & modals (focus trap, Escape, aria-modal), add visible keyboard focus: `focus-visible:ring-2 ring-primary-600 ring-offset-2`.
9. Contrast: white on primary-600 / emerald-600 at 13–15px is below 4.5:1 — keep labels semibold ≥15px or darken; never use `text-subtle` for real info.
