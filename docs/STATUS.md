# Status

Last updated: 2026-09-21

## Built
**Step 1: app shell (web)**
- Workspace root with npm workspaces (`apps/*`, `packages/*`)
- `apps/web`: Next.js 16.3.5, React 19.2, Tailwind 4, React Compiler, lucide-react icons
- Theme tokens (white, cream, red) in `apps/web/src/app/globals.css`
- Navigation, two forms sharing one list of destinations (`src/components/nav-items.ts`):
  - Phone (`src/components/bottom-nav.tsx`): a floating pill from Edward's reference screenshot (2026-09-18), solid white with a soft shadow (2026-09-19), holding Home, Orders and Profile, with Search in its own circle. It slides away on scroll down and returns on scroll up. Content scrolls under it, so `(tabs)/layout.tsx` reserves the room.
  - Laptop, from 768px up: a top bar (`src/components/top-bar.tsx`) with the logo, a search field and Orders and Profile icons, and a left sidebar (`src/components/side-nav.tsx`) with Feed and Favourites. Amended D9, 2026-09-19.
- Laptop layout (decision D9, 2026-09-18): from 768px the shell becomes sidebar plus content, capped at 1280px. The Feed is a grid (2 columns, 3 from 1280px) with rails spanning the full row; Favourites is 2 columns of rows. The phone home header (logo and tabs) hides, since the top bar and sidebar carry them.
- Home header with the Plazed wordmark and the **Feed** and **Favourites** tabs (`src/components/home-tabs.tsx`)
- Routes: `/` (Feed), `/favourites`, `/search`, `/orders`, `/profile`. Favourites renders nothing yet; Search, Orders and Profile show only their title.

Route structure: `src/app/(tabs)/` holds screens with the bottom nav. Full-screen pages (business page, checkout) will live outside `(tabs)`.

**Step 2: Feed**
Layout from Edward: photo-style cards like his reference screenshot (a food delivery app, dark theme), in our white theme. A mix of **large posts** (like an Instagram post) and **smaller horizontal rails** (like suggested accounts).
- Large post (`src/components/feed/post-card.tsx`): full-width 4:5 photo, dark fade at the bottom with business name, caption, delivery fee and delivery time.
- Rail (`src/components/feed/business-rail.tsx`): title plus red "All" link (goes to `/search` for now), swipeable 3:4 business cards showing name, fee and time.
- Order (`src/data/feed.ts`): newest posts first; 2 posts, "Fastest Delivery" rail, 3 posts, "New on Plazed" rail (joined in the last 30 days), then the rest.
- Starting data (`src/data/seed.ts`): 11 invented Accra businesses, 12 posts. Photos are free Unsplash photos stored in `apps/web/public/media/`. Dates are relative to now, so posts always look recent.
- Money helper (`src/lib/money.ts`): integer minor units, formats as GH₵16 (decision D7).
- Cards are not tappable yet: the business page (`/@username`, decision D8) is step 4.
- Checked: lint, type check, build, and a headless browser screenshot at phone width.

Not done on purpose: likes, comments, video posts, the reference's play button. Ask Edward before adding them.

**Step 3: Favourites**
Layout from Edward: a thumbnail row per business, sorted by the most recent visit.
- Row (`src/components/favourites/business-row.tsx`): 72px rounded photo on the left, then business name, `@username`, delivery fee and delivery time.
- Sort (`src/data/favourites.ts`): most recently visited first. A visit is any of the three: placing an order, adding the business to Favourites, or opening its page. The starting data carries one `lastVisitedAt` per favourite (`Favourite` in `src/data/types.ts`); when the database exists, that field is updated by all three actions.
- Starting data (`src/data/seed.ts`): 6 of the 11 businesses, visits spread from 25 minutes to 19 days ago.
- `DeliveryMeta` gained a `tone` prop so the fee and time line works on a white row as well as over a photo. The Feed is unchanged.
- Empty state: one line, for a customer who has added nobody yet.
- Rows are not tappable yet, same as the Feed cards: the business page is step 4.
- Checked: lint, type check, build, and headless screenshots of Favourites and the Feed at phone width.

**Step 4: Business page and menu**
Layout from Edward: a big cover photo with the name on it, dishes as two-column photo cards, and Menu and Posts as tabs.
- Route: `src/app/[handle]/` outside `(tabs)`, so it is full screen with no bottom nav or sidebar (decision D5). The `@` is matched as part of the segment, so `/@auntieesis` works and `/auntieesis` is a 404, which is what D8 requires. `src/lib/handle.ts` does the parsing.
- **Menu and Posts are two routes, not client-side tabs** (`/@name` and `/@name/posts`). Both prerender to static HTML with no JavaScript needed to switch, which matters for the low-end phones in O6. The tab strip itself is a client component only because it needs to know which route is open.
- Top (`src/components/business/business-cover.tsx`): cover photo, back control, name, `@username`, area, fee and time. Back goes to Home rather than browser history, because most people arrive here cold from a shared link and have no history to go back to.
- Menu (`src/app/[handle]/page.tsx`): category headings with two-column dish cards (three columns on a laptop). Each card is photo, name, price.
- Posts (`src/app/[handle]/posts/page.tsx`): a three-column grid of that business's Feed photos, with an empty state.
- Add to Favourites (`src/components/business/favourite-button.tsx`): toggles on screen only. Nothing is saved until sign-in exists, after step 6.
- Menu data (`src/data/menu.ts`): 66 dishes, 6 per business for all 11, with categories, descriptions and prices in minor units (D7). Lookups in `src/data/business.ts`.
- **Photos: 66 new ones in `public/media/dishes/` (11MB), from Unsplash.** Every one was checked by eye on a contact sheet before it was named, and four were thrown out and replaced: two were photos of people rather than food, one was raw meat, one was uncooked dough. A script cannot do this check, so redo it by hand if these are ever replaced.
- Feed post cards, Feed rail cards and Favourites rows are now links to `/@username`.
- Not done on purpose: tapping a dish does nothing. The dish panel and cart are step 5.
- Checked: lint, type check, build (all 22 business pages prerender as static HTML), and screenshots at phone and laptop width.

**Step 5: Dish panel and cart**
Layout from Edward: tapping a dish slides a panel up over the menu; the order shows as a bar across the bottom of the business page; View order opens a taller sheet. One business per order.
- **One business per order** (decision D10). Adding food at a second business asks "Start a new order with ...?" before clearing the first.
- Order rules (`src/lib/cart.ts`): pure functions with no React or Next.js in them (add, change quantity, totals in minor units per D7, the one-business rule, and a guard that cleans whatever comes back out of the browser). Ready to move into a shared package when the native app arrives (P2).
- Order state (`src/lib/order-store.ts`, read with `src/components/cart/use-order.ts`): an external store saved to the browser's localStorage, read through React's `useSyncExternalStore`. Pages stay statically rendered, the server and first client render agree, and two open tabs stay in step. It lives in the browser until sign-in and a database exist, after step 6.
- Dish panel (`src/components/business/dish-sheet.tsx`): photo, name, description, price, quantity stepper, Add to order with the line total.
- Order bar and order sheet (`src/components/cart/order-dock.tsx`): count, total, each line with a stepper (down to zero removes it), then food, delivery and total. Go to checkout is shown but disabled: checkout is step 6.
- Sheets (`src/components/sheet.tsx`) are built on the browser's native `<dialog>`, so Escape, focus trapping and the backdrop are correct without reimplementing them.
- **Bug found and fixed during testing:** the browser's `dialog.close()` fires the same event as a user closing it, so closing the dish panel to show the switch-business question also cleared the chosen dish and the question never appeared. Adding at a second business did nothing at all. `Sheet` now ignores closes it asked for itself. A plain screenshot would not have caught this; it was found by driving the page over the browser's DevTools protocol and clicking through it.
- Checked: lint, type check, build (every page still static), and a scripted click-through: open a dish, set two, add, open the order, confirm the saved order, then try a second business and confirm the question appears and the first order survives.

## Brand, navigation and PWA (2026-09-18 to 2026-09-19)
- The real wordmark is in: the cart Z with its handle and two green wheels, and the green square after the D. Paths taken exactly from Edward's vector PDF, drawn inline by `src/components/wordmark.tsx` (no font, no extra request). A standalone copy is at `apps/web/public/brand/wordmark.svg`. The Bodoni Moda stand in is removed.
- 2026-09-19: Edward found it plain at 26px. The logo is now 1.5 times bigger in the phone header (39px tall) and 1.2 times on laptop, and the phone home header is cream.
- 2026-09-19: Edward's app icon (bag with a chat tail, rising arrow, speed lines) is in on a Plazed red background: browser tab, iPhone and Android home screen. It also sits before the PLAZED wordmark in the phone header and laptop top bar, and the phone logo row is 20% shorter (52px). Details in `docs/design/theme.md`.
- 2026-09-19: Plazed is a PWA (decision D12). Added to the home screen it opens full screen as its own app. Still to do: a Share button for business links and an iPhone install hint (both need Edward's layout), then order notifications with step 6.
- 2026-09-19: the phone navigation pill and Search circle are now solid white with a soft shadow (no border), from a reference Edward sent.
- 2026-09-19: **Share button** next to Add to Favourites on the business page (`src/components/business/share-button.tsx`). Phone share menu, or copies the link on browsers without one. Always shares `plazed.store/@username`. The iPhone install hint is shelved by Edward.
- 2026-09-19: the installed app **opens on Plazed red with the icon** instead of a white screen, on Android (manifest `background_color`) and iPhone (13 startup images in `public/brand/splash/`, made by `apps/web/scripts/make-splash.mjs`). Not yet seen on a real phone: Edward should remove Plazed from the home screen, add it again, and open it, since both phones cache the old opening screen.
- 2026-09-19: Edward still saw white on opening. Fixed the missing iPhone tag (`apple-mobile-web-app-capable`) and added the **animated opening screen**: icon on red, then the name slides up, then the app fades in (`src/components/launch-screen.tsx`, details in `docs/design/theme.md`). Checked by driving Chrome at phone size; not yet seen on a real phone.

## Sign-in (started 2026-09-20)
Edward's reference (a red welcome screen with artwork, one large line and two buttons) turned into `src/app/signin/page.tsx`: the icon artwork on Plazed red, the line "Order from your favourite businesses in one app", then Create account (white) and I have an account (black). The three arrive in turn: line, artwork, buttons (`.rise` in `globals.css`). It closes back to whatever the customer was doing (`src/components/signin/close-sign-in.tsx`). Create account and I have an account open the second screen.
- **Second screen** (`/signin/create` and `/signin/login`, same component): back, logo, artwork, title, one field, Continue, the legal line, then Apple and Google in circles. The field carries a **country selector** (flag and dialling code, tapped to search a country by name or code, opening on Ghana) and asks for the **contact** (the phone number, 6 to 14 digits) because the account is the phone number (D16). Apple is deliberately switched off; Google is not wired yet; there is no third button (see D16).
- **The installed home screen app opens on sign-in** so it can be tested on a phone; closing it lets you in until accounts work.
- **Code step** (`src/components/signin/code-sheet.tsx`), from Edward's reference: Continue slides a sheet up over the contact screen. Title, close, the line naming the number, six boxes (one hidden field behind them so phones can fill the code in automatically), and a **question mark** that swaps the sheet to Get help. No reset: there is no password (D16), so help means reaching a person. The help panel shows its button once `src/data/support.ts` has Plazed's support WhatsApp number, which is waiting on Edward.
- **Account setup**, in Edward's order (2026-09-21), one route each: **name** (`/signin/name`), **birthday** (`/signin/birthday`, three wheels on the page from `src/components/signin/date-wheel.tsx`, not the phone's own date popup, Edward 2026-09-21; Continue waits until a wheel is actually moved, so today's date is never taken as an answer), then the **terms sheet** slides up and Accept and continue opens the app. They share one shell (`src/components/signin/setup-step.tsx`) and a question mark that opens Get help.
- **Checked** by driving the whole flow in Chrome at phone size: number, code, name, birthday, terms, into the Feed.
- **Usernames are for businesses only** (D17, Edward 2026-09-21). Creating a business inside the app, where the business name and `@username` are chosen, is a later piece of work.
- **Keyboard** (Edward, 2026-09-21): every sheet lifts itself above the phone's keyboard, measured from `window.visualViewport`, because iPhone leaves the page at full height when the keyboard opens and a bottom sheet ends up behind it (`src/components/sheet.tsx`). Sheets slide up in 300ms on an ease out curve with the backdrop fading with them, and each step prefetches the next so tapping moves at once. Browser autofill no longer paints its yellow block over a typed number (`globals.css`).
- **Touch and motion** (Edward, 2026-09-21): press dimming, buzz on Android, bouncing dots while a button works, the first screen arriving in order, and screens holding still while the keyboard covers them. Written up in `docs/design/theme.md`.
- **Google and Apple skip the code** (D18): they still give a number, but no verification. Number only sign-in verifies. Neither button is wired yet.
- **This section describes the screens only.** They now save and check for real: see "Sign-in is real (2026-09-21)" below. Identity is D16 (phone number, plus an email for receipts), when sign-in is asked for is D15, how the code is sent is O1 (still not built), and who skips it is D18.
- **Still needed from Edward:** the support WhatsApp number (`src/data/support.ts`); the Terms of Service, Privacy Policy and Community Guidelines (listed on the terms sheet, opening nothing); where the email for receipts is asked for; artwork per setup screen (they all use the app icon).

## Database decided (2026-09-21)
- **P5: Postgres on Supabase**, free tier until the first real paid order, then Pro at $25 a month. Neon was compared on live prices the same day and lost twice: its free tier gives 100 CU-hours (about 400 awake hours in a 730 hour month) and **suspends the compute** when they run out, and its Scale plan doubles the compute rate, so it gets more expensive than Supabase exactly at the scale that matters. Full working in P5.
- **We use Supabase's Postgres only:** no Supabase Auth, no row level security, no Supabase client library, no Edge Functions. Auth is ours because D16 and O1 need a WhatsApp code that Supabase Auth cannot send. This is what keeps the provider a two-way door.
- Edward already has one Supabase project and Free allows two active, so Plazed is the second and there is no spare for staging. Development runs against a local Postgres with plain `.sql` migrations in the repo.
- **Free has no backups,** so a daily `pg_dump` goes in as soon as the schema exists.
- **New in decisions.md (Edward, 2026-09-21):** any decision that would cost weeks or a rewrite to change now carries four lines: Door, Trigger, Cost then, Guard now. Cheap-to-change things are deliberately left out. See `tasks/lessons.md`.

## Sign-in is real (2026-09-21)
An account is now a row in Postgres, and the screens that used to walk straight through are checked.

**Shape (P2).** Three framework-free packages, so the native app gets the same behaviour later:
- `packages/core`: pure rules, no database and no Next.js. UUIDv7 ids (P3), E.164 phone numbers, the six-digit code, the session token and every limit in one file.
- `packages/db`: the only place that talks to Postgres. **Reads and writes are separate functions from the first commit**, both pointing at one database today; pointing reads at a replica later is one environment variable (P5). Plus HMAC hashing of codes and SHA-256 of session tokens.
- `packages/auth`: the sign-in rules (`requestCode`, `verifyCode`, `startSession`, `saveName`, `saveBirthday`), returning a result rather than throwing.
- `apps/web/src/app/v1/auth/*`: six route handlers that parse a request, call a package and format the reply. No rules in them.

**What is stored.** `packages/db/migrations/0001_accounts.sql`: `accounts` (phone is the identity and is checked against E.164 by the database itself, plus `phone_verified_at` so "we have the number" and "we proved it" stay two facts, per D18), `verification_codes`, `sessions`. Run with `npm run migrate --workspace @plazed/db`.

**Security, in on day one rather than bolted on later.**
- The code is never stored, only an HMAC of it under `AUTH_CODE_SECRET`. Six digits is a million guesses, so a stolen database must not be a stolen account.
- The session cookie holds the raw token; only its SHA-256 is in the table.
- Hashes are compared in constant time, so the answer cannot be worked out from how long the comparison took.
- A code is spent with `consumed_at is null` in the update, so two requests arriving together cannot both use it.
- Three separate limits, all from O1: one tap cannot send two messages (60 second resend wait), one number cannot pull more than 5 codes an hour, one address cannot pull more than 20. Five wrong guesses kill the code even if the right one is typed next.
- `last_seen_at` is written at most once a day, so a page view is not a database write.

**Screens now wired.** Contact asks for the code before the sheet opens, so a refused number is said on the screen you are already looking at. Six digits are checked as they land, with no button. A refusal shows a line and empties the boxes. Somebody signing back in who already has a name and birthday **goes straight to the Feed**, skipping setup. `/signin/name` and `/signin/birthday` redirect to `/signin` if reached without a session. The installed app no longer asks a signed-in customer to sign in.

**Checked.** Lint, type check and build clean, every business page still prerenders static and only the API and the two setup screens are dynamic. Then driven for real: the API over curl (resend wait, hourly limit, bad number, wrong code, the attempt limit killing a good code, replay of a spent code, name trimming, 31 February and future dates refused, a birthday that does not shift a day across timezones, saves refused with no session, sign out), and the whole flow in Chrome at phone size twice: a new number through number, code, name, birthday, terms into the Feed, and a returning number straight into the Feed.

**One bug worth knowing about.** Every correct code was refused, because the six-digit check was built as a regular expression inside a template literal and the way I wrote the file swallowed a backslash, turning it into a pattern that matched nothing. Type checking and the build both passed. Written up in `tasks/lessons.md`.

**Development database.** PostgreSQL 18.6 installed locally (`postgresql-x64-18` service, database `plazed`). `apps/web/.env.example` says what to set; `.env.local` is not committed. The Supabase project does not exist yet.

**Not done on purpose.** Sending the code is O1 and is not built, so the code is printed in the terminal running the app and appears nowhere near a response. Google and Apple are still not wired (D18). Nothing collects the email for receipts yet (D16). Sign out works over the API but has nowhere to be tapped, because Profile is a layout Edward has not given.

## The real database is live (2026-09-21)
- **Supabase project created** (Edward). Region **eu-west-1, Ireland**, running **PostgreSQL 17.6**. The local development database is Postgres 18.6, so nothing may use a feature that exists only in 18.
- **Schema applied** with `npm run migrate:supabase --workspace @plazed/db`. Four tables, no rows. Development still points at the local Postgres, which is what keeps anything Supabase-specific out of the code (P5).
- **Three connection strings exist for one database and they are not interchangeable.** The transaction pooler (port 6543) is for the app on Vercel, the session pooler (port 5432) is for migrations and backups from a laptop, and the direct connection is IPv6 only, so this machine cannot reach it at all. `apps/web/.env.example` explains which is which.
- **The production connection was tested the way production will use it**, not just as a migration: parameterised queries, a real transaction with a rollback, and six queries at once, all through the transaction pooler on 6543. Prepared statements were the risk there, and `pg` does not use the kind that break under it.
- **SSL** is required for anything not local. Honest limitation, recorded in `packages/db/src/client.ts`: Supabase's certificate is not signed by a public authority, so the connection is encrypted but the far end is not verified. Verifying properly means shipping their certificate authority file. **Worth doing before real money moves.**
- **Daily backup** (`packages/db/scripts/backup.mjs`, or `npm run backup --workspace @plazed/db`), registered as the Windows task **"Plazed database backup"** at 01:30 daily, writing to `C:/Users/HP/PlazedBackups`, keeping the last 14 and logging every run to `backup.log`. Proven by running it unattended, not only by hand. It is honest about what it is: a laptop that has to be switched on. It stops mattering the day Supabase Pro is turned on, which is the first real paid order.
  - It failed silently three times first. Under the Windows scheduler there is no console, and a failed write to stdout arrives as an error event on the stream rather than as something a try/catch around the write could ever catch. Two lines at the top of the script fix it and say why.

## Live in production (2026-09-21)
`plazed.store` runs on the real Supabase database. Proven, not assumed: a request to the live site created a real verification code row in Ireland with the caller's address recorded for the rate limit, and the row was then deleted so production starts empty.

**The deploy failed twice first, and neither cause was visible locally.**
1. `apps/web` imported `@plazed/auth`, `@plazed/core` and `@plazed/db` while declaring none of them. It resolved on a laptop only because npm workspaces puts every package in the shared root folder and Node walks up to find it. Fixed by declaring them. Real bug, but not the cause.
2. **The actual cause:** Next does not compile anything inside `node_modules`, our packages live there as workspace links, and their entry point is a `.ts` file. A file Next will not compile is a file it will not resolve, which arrives as "module not found" with nothing in it about TypeScript. Turbopack usually detects workspace packages and handles it, which is why every local build passed, but that detection does not happen on Vercel. Fixed with `transpilePackages` in `apps/web/next.config.ts`.

**Lint, type check, build and two clean installs from the lockfile all passed locally through both failures.** For anything about how packages are wired together, the deploy is the only real test. In `tasks/lessons.md`.

**Vercel has `DATABASE_URL` (transaction pooler, 6543) and `AUTH_CODE_SECRET` set** (Edward, 2026-09-21).

## Loose ends from this, in the order they matter
1. **The database password is in the chat log** of the session that set this up. Edward's call (2026-09-21) was to use it now and rotate later. **Rotate it in Supabase before anyone real signs up**, then update `.env.supabase.local` and the Vercel variable.
2. ~~Vercel environment variables~~ (done 2026-09-21). **But the production `AUTH_CODE_SECRET` was printed into the same chat log as the password**, so rotate both together, not just the password.
3. **Verify Supabase's certificate** properly before taking money.

## Next chat: start here
1. **Send the code for real (O1).** Everything else about sign-in works; the code only reaches the terminal. WhatsApp first (customer messages first, which Meta made free), SMS as the fallback. This is the last thing between sign-in and a phone that can actually sign in.
2. ~~Database, migration and Vercel variables~~ (all done 2026-09-21). `plazed.store` runs on the real Supabase database and was proven writing to it. What is left from this work is rotating the two exposed secrets, under "Loose ends" above.
3. **Step 6, checkout and order tracking.** Edward's direction (2026-09-19): delivery address from the phone's location or typed in; checkout fields as proposed (phone, note, payment method, Pay). Order flow is D13: the business confirms, then the customer pays, unless the business turns on auto confirm; unconfirmed orders expire after 5 minutes. My checkout and tracking sketches are still unapproved, so the screens need Edward first (lessons.md). Payment is O2; an order must be idempotent and its paid status must come from the payment company's webhook, never from the phone.
4. **Delivery (O7) is on hold** and blocks a real order. The customer must see only a fee, riders want paying on the spot, and Plazed must not be responsible. Options and the ideas left to weigh are in the decision.
5. **Smaller, waiting on Edward:** a Message button next to Add to Favourites and Share (needs sign-in and a chat screen layout); business creation inside the app, where a business picks its `@username` (D17).

## Waiting on Edward
1. **Sign-in: the screens after the first one** and how they flow (Edward, 2026-09-20). Also the wording of the line on the first screen.
2. **Step 6:** delivery (O7) is on hold; approval of the checkout and tracking sketches; payment company (O2) still open. The wallet is an idea only, no decision (D13).
3. **Feedback on the Feed, Favourites, the business page and the cart** as built
4. **Sign-in odds and ends:** the support WhatsApp number (`src/data/support.ts`, the Get help button is hidden without it); the real Terms of Service, Privacy Policy and Community Guidelines (the rows are listed but open nothing); where the email for receipts is asked for (D16 says it is collected, but it is not in Edward's screens); artwork for each setup screen (they use the app icon for now); **the Profile layout**, which is where Sign out has to live (the API works, nothing can tap it); **where a refusal appears on each screen** (a red line under the field for now, which is my choice, not yours).
5. Exact hex codes for cream and red (current ones are estimates)
6. Proposed decisions P2, P3, P6, P7, P8 in `docs/architecture/decisions.md`. P2 and P3 are needed before the accounts API is written.

## Next (agreed build order)
1. ~~App shell, theme, bottom navigation~~ (done)
2. ~~Feed~~ (done, pending Edward's feedback)
3. ~~Favourites list~~ (done, pending Edward's feedback)
4. ~~Business page and menu~~ (done, pending Edward's feedback)
5. ~~Dish panel and cart~~ (done, pending Edward's feedback)
6. Checkout and order tracking
7. Search and profile

Sign-in and the database came early, out of order, because the screens were already built and Edward asked for them to work (2026-09-21). Food, businesses and menus still run on starting data; only accounts are real.

## Known issues
- **Moving out of OneDrive.** 10 projects were moved to `C:\Users\HP\All Projects` on 2026-09-17, then PLAZED. `Html Projects` is still in OneDrive: 663 files (3.3 GB, mostly .MOV videos) are cloud-only, and OneDrive stopped downloading them (no network traffic for 20 minutes). To finish: in Explorer, right click `OneDrive\All Projects\Html Projects`, choose "Always keep on this device", wait for the download, then move the folder. Moving out of OneDrive removes the cloud copy, so set up git plus GitHub for backup.
- **Domain: `plazed.store`**, bought on Namecheap 2026-09-18 and live the same day. Verified from outside Vercel: `plazed.store` serves the app (200), `www.plazed.store` returns a 308 to it, certificate issued on both. The apex is the real address, so business links are `plazed.store/@kofisgrill`; see D8.
  - Namecheap (Advanced DNS): A record on `@` = `216.198.79.1`, CNAME on `www`. Both values come from the Vercel domain card and are per project now, not the old shared IP. Namecheap's default `www` parking CNAME and `@` URL Redirect had to be deleted first.
  - Loose end: the `www` CNAME still resolves to `plazed.vercel.app` instead of the project's own CNAME target. It works, because `www` only needs to reach Vercel to redirect, but it breaks if the Vercel project is ever renamed. Swap it for the value under "View DNS configuration" on the `www.plazed.store` row.
- Deployed at `https://plazed.vercel.app` (Vercel, auto-deploying from `main`).
- Git: `https://github.com/Edfrvr/Plazed.git`, branch `main`, first commit pushed 2026-09-17. The `unrelated/` folder (an old launch video project) is ignored and not pushed.
