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
Edward's reference (a red welcome screen with artwork, one large line and two buttons) turned into `src/app/signin/page.tsx`: the icon artwork on Plazed red, the line **"The ordering app for the rest of us"** (Edward's wording, 2026-09-22, replacing "Order from your favourite businesses in one app"), then Create account (white) and I have an account (black). The three arrive in turn: line, artwork, buttons (`.rise` in `globals.css`). It closes back to whatever the customer was doing (`src/components/signin/close-sign-in.tsx`). Create account and I have an account open the second screen.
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
3. ~~Verify Supabase's certificate~~ (done 2026-09-21, see below).


## The database connection is verified, not just encrypted (2026-09-21)
Connections were encrypted while never checking who was on the other end, because Supabase signs its database certificates with its own root, which no operating system trusts. Anything able to sit in the path could have presented its own certificate and read every query.

- **Supabase's root ships with us.** `packages/db/src/ca.ts` holds it as a string for the app, because a file sitting next to the source is not guaranteed to be bundled into a serverless function, and a missing certificate would fail every database call in production while passing every test on a laptop. `packages/db/certs/supabase-prod-ca-2021.crt` is the same certificate as a file, because `pg_dump` takes a path.
- **It was not taken off the connection we are trying to verify,** which would be circular: anything in the middle would simply hand us its own root. It came from Supabase's published download over public-CA HTTPS, a different chain of trust, and was then compared byte for byte against what the pooler actually presented. The fingerprint is in `ca.ts`. The root expires 2031-04-26; the certificate it signs, 2030-03-11.
- **Two real holes were found doing this, both in `tasks/lessons.md`.**
  1. `pg` merges a parsed connection string **over** the options handed to it, so one `?sslmode=require` in an environment variable replaces the whole `ssl` object, certificate authority included. Vercel's dashboard hands out URLs with that on them. TLS settings are now stripped out of the connection string, so only our code decides.
  2. The nightly backup gave `pg_dump` the raw URL, and libpq defaults to `sslmode=prefer`, which accepts any certificate it is handed. The whole database was going over the internet encrypted but unverified. It now gets `verify-full` with our root, passed through the environment rather than the URL, because a query string would turn the space in the path into a `+` that libpq never decodes back.
- **Checked by proving it fails when it should**, not just that it connects: `npm run check:ssl --workspace @plazed/db` refuses to pass if a connection is accepted without our certificate. A throwaway certificate authority was generated and `pg_dump` correctly refused it ("certificate verify failed"), and with no root supplied at all it refused too. A connection that accepts anything also connects, so "it connected" proves nothing.
- **`DATABASE_CA_CERT`** holds a replacement certificate if Supabase ever rotates theirs, so that is one variable rather than a deploy while every database call is failing.

## Sign-in codes are sent for real (2026-09-21)
**WhatsApp is dropped** (Edward). SMS through **Arkesel**, decided on live prices the same day: GH₵0.0219 to GH₵0.0310 per message, against Twilio's $0.3741 to Ghana, which is at least 50 times more. There is no free option; every "free tier" is a handful of test messages. Full working and what we gave up is in O1 in `docs/architecture/decisions.md`.

**`packages/notify`, a fourth framework-free package.**
- `src/sms.ts`: one function type, `SmsSender`, so the provider is a two-way door. Nothing above this layer knows who sends a message.
- `src/arkesel.ts`: one POST to `https://sms.arkesel.com/api/v2/sms/send`. **No SDK.** Every npm wrapper for a Ghanaian provider is a one-person 0.1.x package, several last published in 2018 to 2021, and this is a single request in the path of every sign-in. `fetch` with a 10 second timeout instead.
- `src/sign-in-code.ts`: the words on the phone. The code comes first, because both phones read it out of the message to fill it in automatically and find it most reliably near the start. 69 characters, which matters: over 160 is charged as two messages.
- `src/terminal.ts`: development only, prints to the terminal. **Production refuses to use it.** With no API key, production fails every send with a reason in the log rather than printing codes where no customer can read them.

**Their OTP product is deliberately not used.** It generates, stores and checks the code for GH₵0.035 against GH₵0.0219 for a plain message. All of that already exists here, with the code stored only as an HMAC and the attempt limits in the database, so theirs would mean paying more to hand a third party the one secret that opens an account.

**The failure path is the part that took the thought.** A send now reports whether the message **definitely did not go out**, or whether we cannot tell, and the two are treated differently. A refusal throws the stored code away, so the 60 second resend wait is not counted against a message that never existed; a timeout keeps it, because the message may be arriving and the code in the customer's hand has to keep working. Getting this backwards locks one customer out for a minute and breaks another's working code. The screen says two different things for the two cases.

**Checked.** Lint, type check and build clean, every business page still prerenders static. 28 tests against a fake Arkesel (`node packages/notify/scripts/test-arkesel.mjs`) covering both response shapes their own pages disagree about, a rejected number, an out-of-credit reply, a 503, a 200 that is not JSON, and no reply at all. 17 tests against the real local database (`npm run test:request-code --workspace @plazed/auth`) proving the stored code survives or is discarded correctly. Then over the running app: a code requested, the message printed with the code in it, and a second request held by the resend wait.

**The sender ID was pending, and then delivery turned out to be far too slow (2026-09-21 to 2026-09-22).** Two separate problems, in order:
1. **Held messages.** A request through `plazed.store` was accepted by Arkesel and charged, but reading it back (`GET /api/v2/sms/{id}`) showed `PENDING APPROVAL` against sender `Plazed`. Arkesel takes the message, takes the credit and holds it until the networks clear the sender ID. Cleared a few hours later, and the held messages were then delivered in a batch.
2. **Thirty minutes (Edward, 2026-09-22). This is the blocker now.** With the sender ID approved, a real sign-in code took about half an hour to reach his phone. `CODE_LIFETIME_MS` is 10 minutes, so **the code was dead before it arrived**. Sign-in over SMS does not currently work for a real customer, whatever the logs say.
   - Not yet diagnosed. It could be a newly approved sender ID still settling on the networks, an Arkesel queue, or the route they put us on. **We cannot tell from here, because we do not store Arkesel's message id**, so there is no way to look up what happened to a specific code. That is the first thing to fix.
   - Raising the code lifetime is not the answer on its own: a code valid for 30 minutes is a wider window for anyone holding the phone, and it still leaves a customer staring at the code screen for half an hour. The delivery has to be fixed, or the provider changed.
- ~~Either way, our code cannot tell a delivered message from a held or crawling one~~ **(fixed 2026-09-22, see below).**

## Delivery reports: the app now knows what happened to a message (2026-09-22)
Arkesel answers `success` the moment it accepts a message, which is not the same as a phone receiving one. That is how a batch of held messages and then a 30 minute delivery both looked like success from inside the app, while the account was charged for each one.
- **Migration `0002_sms_delivery.sql`** adds `provider`, `provider_message_id`, `delivery_status` and `delivery_status_at` to `verification_codes`, with a partial index on the message id because that is all a callback knows to look a row up by. Applied locally and to Supabase. `delivery_status` is free text on purpose: Arkesel's own guide says their list of statuses is incomplete, and a migration is a bad place to learn about a new one.
- **The message id is kept** after a successful send (`setCodeMessage`), so a slow or missing code can finally be looked up. Their API only answers questions about an id it gave us, so before this there was nothing to ask with. Writing it down is deliberately outside the send: failing to record an id must not turn a message that went out into an error.
- **`callback_url` goes with every send** (`SMS_CALLBACK_BASE` and `SMS_CALLBACK_SECRET`), and Arkesel calls `/v1/sms/delivery/<secret>?sms_id=..&status=..` when a message settles. Both variables or neither: half-set means no callback is asked for at all.
  - **The secret is a path segment, not a query parameter**, because Arkesel appends its own query string and a URL that already has one is a good way to discover how a provider joins two together.
  - Anyone on the internet can reach that address, so the secret is the only thing stopping a stranger marking every code dead. A wrong token gets a 404, not a 401: an address not in use should not confirm it exists. Compared in constant time.
  - **GET and POST are both accepted.** Their documentation does not say which it uses, and guessing wrong would lose every report silently.
- **What a status does** (`deliveryOutcome` in `packages/core`): `DELIVERED` is success; `EXPIRED`, `NOT_DELIVERED`, `PROHIBITED` and friends kill the code so it cannot be used later, and log that somebody was waiting; `SUBMITTED`, `QUEUED` and `PENDING APPROVAL` change nothing. **Anything we have never seen is recorded and acted on in no way**, which is Arkesel's own advice and the safe direction: treating an unfamiliar status as failure would break sign-in for everybody at once.
- A failed code is **expired, not deleted**: the message was already paid for and the row is what the hourly limits are counted from. A report that matches no row is answered `200` anyway, because a provider that gets an error back may retry for hours or abandon the callback, and a report we cannot match is not their fault.
- **Checked without sending a single message** (Edward had 1 credit left and asked for it not to be spent): 30 cases against the real local database covering the status mapping, the id being stored, a delivered report, a failed report actually killing the code so `verifyCode` then refuses it, an unknown status leaving it alone, an unmatched id, and empty reports (`npm run test:delivery --workspace @plazed/auth`). 30 more against a fake Arkesel including the callback URL being sent and omitted (`npm run test:arkesel --workspace @plazed/notify`). Then the real route over HTTP: wrong token 404, missing parameters 400, a real report 200 with the row updated and the log line written, and POST accepted as well as GET.
- **Before launch, this needs delivery reports.** Arkesel's `success` means accepted, not delivered. Two small pieces, neither built: store Arkesel's message id against the code row so a missing message can be traced at all, and register a callback so Arkesel POSTs `sms_id` and `status` when a message settles, letting us kill a code that failed and log the failure instead of silence. Not testable until the sender ID is approved, since every message is held.

**Temporary: one test number signs in without an SMS.** Edward's call, so building can continue while SMS is unusable. `AUTH_TEST_PHONE` and `AUTH_TEST_CODE` give one number a fixed code and skip the message. It changes only what a code *is*, never how one is *checked*, so the code still expires in 10 minutes, still dies after five wrong guesses, is still single use and is still stored as an HMAC, and `verifyCode` has no branch for it. Proven: the fixed code opens that number and is refused for any other ("wrong", 4 attempts left). Every use writes a line to the log. Details in `packages/auth/src/test-number.ts`.
- **Added 2026-09-21, removed the same day when the sender ID cleared, then put straight back on 2026-09-22** once a real code took 30 minutes. That history matters: it is not in place because nobody got round to removing it, it is in place because SMS sign-in does not work yet.
- **The condition for removing it is no longer "the sender ID is approved".** It is a real code arriving in well under 10 minutes, seen on a real phone. Until then, taking it out only blocks Edward again.
- While it is set, `npm run check:profile` can sign in. With it gone that harness skips, since it has no other way in.

**Waiting on Edward before a real phone can sign in:**
1. ~~An Arkesel account with credit~~ (done 2026-09-21). Account is live, **2 messages left**, GH₵0.20. Needs topping up: three credits went on held messages and one on a mistake (see `tasks/lessons.md`). GH₵20 is about 645 messages.
2. ~~Get the sender ID "Plazed" approved~~ (approved 2026-09-21). **Now: ask Arkesel why a code took 30 minutes**, quoting the number and the time. Worth asking directly whether the account is on a slower route and what it costs to be on a faster one. This is the single thing standing between Plazed and a customer who can sign in.
3. ~~The API key on Vercel~~ (done 2026-09-21, verified by pulling it back and authenticating with it). **It is in a chat log, so rotate it:** regenerate in the dashboard, paste the new one into Vercel, and it can be verified from here without being seen. Same list as the database password and `AUTH_CODE_SECRET`.
4. `ARKESEL_SENDER_ID` only if the approved name is something other than "Plazed".

## Profile (2026-09-21)
Layout from Edward's reference screenshot: the avatar, name, joined date, two buttons, and a hamburger at the top right that pulls the **Menu** up from the bottom with Log out last and in red.
- `src/app/(tabs)/profile/page.tsx` and `src/components/profile/profile-menu.tsx`. Signed out, the same page offers Sign in instead.
- **Signing out finally has somewhere to be tapped.** It has worked over the API since sign-in was built, but no screen could reach it, so once you were signed in on a phone there was no way out and no way to test signing in twice.
- Menu rows, chosen by Edward: Account settings, Payment methods, Contact support, Terms of Service, Privacy Policy, Community Guidelines, Log out. **Only Log out does anything yet**, the same way the terms sheet lists documents that open nothing, and for the same reason: the documents and the Account settings layout are waiting on Edward, payment is waiting on O2, and Contact support needs the WhatsApp number missing from `src/data/support.ts`. His reference also had Manage memberships, Partners, Affiliates, Resolution center and Accounts (not us), and a light and dark theme switcher (Plazed has one theme).
- `Account` now carries `created_at`, so "Joined Sept 2026" is real data rather than a guess. No migration: the column already existed and was simply never selected.
- **Three fields from his reference are deliberately missing, and one of them reverses a decision made the same day.** `@username` would undo D17 and put customers into the `plazed.store/@name` namespace that D8 sells to businesses; a followers count needs person to person following, which does not exist (Favourites is a customer following a business); location is not a column and is personal data under O5. Written up as **P10 in `docs/architecture/decisions.md` with three ways to resolve the namespace**, and nothing invented on screen meanwhile.
- **Checked by clicking it in a real Chrome at phone size**, not by screenshot: `npm run check:profile --workspace @plazed/web`, kept in the repo now rather than rewritten every session. It signs in, taps the hamburger, checks the sheet really opened, that every row is there and at least 44px tall, that Log out is the brand red, closes with the X, then logs out and checks the session is genuinely gone and the page flips back to Sign in.
  - **Run it against a production build, not `next dev`.** Under headless Chrome the dev HMR socket can fail and then nothing hydrates, so every interactive check fails for a reason that has nothing to do with the app. That cost an hour of chasing a bug that was not there.

## The business side starts here (2026-09-22)
Edward's point, and it is the right one: we built the whole ordering side against eleven invented businesses. Nobody can order from a shop that cannot be created. So the focus moves to the business side, and it starts underneath, because "create a business" is meaningless while businesses are hand-typed TypeScript objects.

**Two decisions first, both in `docs/architecture/decisions.md`.**
- **P11: one business core, one body per kind.** Plazed is not only food. Everything every business has (owner, name, `@username`, area, cover, description, delivery, draft or live, posts) is shared, in one table with one setup flow and one page shell. What only food has (categories, dishes, prices) is its own tables, own setup step and own page body. **`kind` exists from the first migration**, set to `food`. A tailor later means a `services` table beside the food one, not instead of it: days of work rather than a rewrite. Deliberately **not** a generic system of flexible fields, which would build a website builder and make food worse. `kind` (structural, ours, drives layout) and `category` (what they call themselves, drives search) are kept separate. Delivery is a capability, not a kind.
- **P12: the catalogue lives in Postgres, and business pages stay static.** Read at build, regenerated when a business edits. `plazed.store/@kofisgrill` stays instant HTML on a cheap phone, which is what D8 and O6 are for. **Next.js 16 Cache Components was not adopted**: it is opt-in, replaces the route configs this app uses, and its own docs treat adoption as a guided migration. Worth its own look, not folded into this.

**Slice 1, done: the catalogue is in the database.** No new screens, nothing changed on screen.
- `0003_businesses.sql`: `businesses`, `business_posts`, `menu_categories`, `menu_items`. Case-insensitive unique `@username` enforced by an index rather than by every query remembering (D8). Money in minor units (D7), one currency per business. **A composite foreign key on `(category_id, business_id)` means a dish can never end up under another business's heading**, which is why `menu_items` can safely hold `business_id` as well as its category.
- `0004_catalogue.sql`: the 11 businesses, 12 posts, 25 categories and 66 dishes, generated once from the old TypeScript by `packages/db/scripts/make-catalogue-seed.mjs`, which stays in the repo so it is clear nobody typed 66 dishes into a migration. Dates are emitted as **ages** (`now() - interval`), not moments, so the Feed still reads as recent the way the old relative dates did.
- **Ids are UUIDv7 now (P3)**, so `b01` and `d101` are gone. **Usernames did not change, so no shared link breaks.** Two consequences handled: the favourites starting list is keyed by username instead of a dead id, and the order saved in a browser holds a business id, so the `localStorage` key is now `plazed.order.v2` and a basket from before this is dropped rather than offering to "start a new order with" a business nothing can name.
- Reads live in `packages/db/src/businesses.ts`, so no screen knows where a menu came from (P5, P2). `apps/web/src/data/types.ts` re-exports the shapes, which is why no component changed. `Money` moved to `@plazed/core` because the database produces it and the phone app will read it; formatting stayed in the web app.
- **`publishedBusinesses` only returns a business fit to show**: live, with a cover and delivery details. One missing a cover is skipped and said out loud rather than drawing half a card. **Publishing has to refuse a business like that**, which is a rule for slice 5.
- `apps/web/src/data/seed.ts` and `menu.ts` are deleted.
- **Checked:** lint, type check, build, and the route map is unchanged, which was the point: the Feed and Favourites are still static, and all 22 business pages still prerender as static HTML, now from Postgres at build time. `dynamicParams` defaults to true (confirmed in the bundled Next 16 docs), so a business that publishes after a build gets its page on first visit. Then read off the running production build: the Feed with both rails, a business page with its categories and dishes in the order the business chose, Favourites, and a posts page. Migrations applied to Supabase as well, which had to happen **before** pushing or the Vercel build would have had no tables to read.

**Slice 2, done: a business can be created.** Reached from Profile, Menu, **My business**.
- **P10 is settled first** (Edward, 2026-09-22): **customers have no username.** D17 stands, businesses own the `plazed.store/@name` namespace alone, and no customer can ever take a name a business wants. One consequence on a live screen: a customer profile is an account and not a page, so **Share profile** was removed from Profile, along with the `@username` and followers count that were never built.
- **Handle rules in `packages/core/src/username.ts`.** 3 to 30 characters, lowercase letters, digits and underscores, not starting or ending with an underscore. No capitals, so `@KofisGrill` and `@kofisgrill` can never be two businesses. No dots, so nothing ends in `.jpg` or contains `..` in a URL. A reserved list covers both our own paths (`orders`, `search`, `profile`, `v1`) and words that would appear to speak for Plazed (`support`, `billing`, `security`).
- **The unique index decides who gets a handle, not a question asked beforehand.** The availability check while typing is only advice: between that answer and the insert somebody else can claim it, so `createBusiness` reads the index's verdict from the unique violation and the screen says "somebody took that name just now". Anything else is a race with two owners of one link.
- **`packages/business`**, a fifth framework-free package, holds the rules. Route handlers at `/v1/businesses` (create, list your own) and `/v1/businesses/username` (availability) parse and format only. Availability needs sign-in, or it is a free tool for reading off which handles exist one guess at a time.
- **Created as a draft.** `published_at` stays null, so it is invisible: not in the Feed, and `plazed.store/@name` is a 404 until it is published.
- **`ownedBusiness` takes the owner as part of the query** rather than checking afterwards, so there is no version of it that reads somebody else's business and forgets to compare.
- **Checked:** 37 cases against the real local database (`npm run test:create --workspace @plazed/business`) covering the handle rules, the reserved list, case-insensitive collisions, tidying, and that only the owner can read a business back. Then the whole form clicked in a real Chrome at phone size (`npm run check:business --workspace @plazed/web`): taken handles, reserved handles, a handle with a space, Create staying disabled until everything is right, creating it, landing on My business showing "Not open yet", and the draft's public page being a 404. Test businesses were deleted afterwards, and nothing touched production.
- **One real lint error worth keeping in mind:** the availability state was being set synchronously inside the effect. It is now worked out from "we have no answer about this exact handle yet", which is both correct and one render fewer. The browser check was re-run after that refactor, because the refactor changed exactly what the check covers.
- **The layout is my proposal, not Edward's.** Four fields: business name, the `plazed.store/@` link, what kind of food, and where they are. Waiting on his reaction.

**Next slices, in order.** 3: the menu editor, and the revalidation that keeps a page static after an edit (P12). 4: photos, which needs **P7 decided**. 5: publish, with a review gate, because right now anyone could create "KFC" and take orders as them, and because `publishedBusinesses` skips a live business with no cover photo. 6: receiving orders, which waits for step 6.

## Next chat: start here
1. ~~Send the code for real (O1)~~ (built 2026-09-21, SMS through Arkesel, WhatsApp dropped). **The code is written and tested; it cannot send until Edward opens the Arkesel account and registers the sender ID.** Registration takes days to weeks, so it is the one thing worth starting before anything else. Details under "Sign-in codes are sent for real" above.
   - **Worth doing while that queue runs:** a second provider behind the same interface, so one provider being down does not stop every sign-in in the country. mNotify is the obvious second at a similar price. Not built yet, and not urgent until real customers depend on it.
2. ~~Database, migration and Vercel variables~~ (all done 2026-09-21). `plazed.store` runs on the real Supabase database and was proven writing to it. What is left from this work is rotating the two exposed secrets, under "Loose ends" above.
3. **Step 6, checkout and order tracking.** Edward's direction (2026-09-19): delivery address from the phone's location or typed in; checkout fields as proposed (phone, note, payment method, Pay). Order flow is D13: the business confirms, then the customer pays, unless the business turns on auto confirm; unconfirmed orders expire after 5 minutes. My checkout and tracking sketches are still unapproved, so the screens need Edward first (lessons.md). Payment is O2; an order must be idempotent and its paid status must come from the payment company's webhook, never from the phone.
4. **Delivery (O7) is on hold** and blocks a real order. The customer must see only a fee, riders want paying on the spot, and Plazed must not be responsible. Options and the ideas left to weigh are in the decision.
5. **Smaller, waiting on Edward:** a Message button next to Add to Favourites and Share (needs sign-in and a chat screen layout); business creation inside the app, where a business picks its `@username` (D17).

## Waiting on Edward
1. **Sign-in: the screens after the first one** and how they flow (Edward, 2026-09-20). Also the wording of the line on the first screen.
2. **Step 6:** delivery (O7) is on hold; approval of the checkout and tracking sketches; payment company (O2) still open. The wallet is an idea only, no decision (D13).
3. **Feedback on the Feed, Favourites, the business page and the cart** as built
4. **Sign-in odds and ends:** the support WhatsApp number (`src/data/support.ts`, the Get help button is hidden without it); the real Terms of Service, Privacy Policy and Community Guidelines (the rows are listed but open nothing); where the email for receipts is asked for (D16 says it is collected, but it is not in Edward's screens); artwork for each setup screen (they use the app icon for now); **the Profile layout**, which is where Sign out has to live (the API works, nothing can tap it); **where a refusal appears on each screen** (a red line under the field for now, which is my choice, not yours).
5. **Arkesel, so codes can actually reach a phone (2026-09-21).** An account with credit (free to sign up, GH₵20 is about 645 messages), the sender ID "Plazed" registered with the networks (3 to 5 business days up to 4 weeks, nothing delivers without it), then `ARKESEL_API_KEY` set on Vercel. Until then the code only prints in the terminal on this machine.
6. **Rotate the two exposed secrets** (the database password and `AUTH_CODE_SECRET`, both printed into an earlier chat log) before any real customer signs up. This is now the only thing left from the database work.
7. Exact hex codes for cream and red (current ones are estimates)
8. Proposed decisions P6, P7, P8 in `docs/architecture/decisions.md`. P2 and P3 were agreed on 2026-09-21 and are built.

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
