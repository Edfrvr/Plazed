# Architecture decisions

Scale target: 100M users across Ghana and West Africa. Every decision lists its good and bad sides.

**How to read this:** the goal is not to build for 100M users on day one. Distributed systems for an app with no users waste months. The goal is to get the **one-way doors** right now (things that are very expensive to change once real data and links exist) and keep everything else easy to swap later. Each entry says which kind it is.

- **One-way door:** hard to reverse once users, data or shared links exist.
- **Two-way door:** can be swapped later at moderate cost.

Status labels: **Decided** (in the code), **Proposed** (recommended, needs Edward's yes), **Open** (needs a choice).

**Projecting forward** (Edward, 2026-09-21). A decision is not judged on whether it is good today, but on what happens when we have to twist it. So a decision carries four extra lines when, and only when, changing it later would cost weeks or a rewrite:

- **Door:** one way or two way
- **Trigger:** the specific future event that forces a revisit, written as "when X happens"
- **Cost then:** hours, days, weeks, or rewrite
- **Guard now:** the one cheap thing we do today that keeps "cost then" low

If we could work around it in days, it is not written down. The doc stays short enough to read.

---

## Decided

### D1. Web first, native app later
The first client is a phone-first web app. A native app (likely Expo / React Native) comes after ordering works. Two-way door.
- **Good:** shared business links open instantly with nothing to install, which is core to the product. One codebase while the idea is being proven. Link previews and search engines work.
- **Bad:** web apps feel less native, and on iPhone web push notifications and home screen install are limited. A second client will be needed, which is why shared logic must not be tied to Next.js (see P2).

### D2. Monorepo with npm workspaces
One repository: `apps/web` now, `apps/mobile` and `packages/*` (shared types, money, validation, design tokens) later. Two-way door.
- **Good:** web, mobile and backend share one set of types and rules, so a change to "what an order is" happens in one place. One pull request can change everything together.
- **Bad:** npm workspaces are slower than pnpm and have no build caching. When the second app arrives, switch to pnpm with Turborepo (a few hours of work). pnpm was not used now because it is not installed on this machine.

### D3. Next.js 16 App Router, Server Components by default, React Compiler on
Two-way door (framework choice), but switching later is a rewrite of the web client.
- **Good:** Server Components send less JavaScript to the phone. Many customers will be on low-cost Android phones and expensive mobile data, so less JavaScript means faster loads and less data used. React Compiler removes most manual performance tuning. Largest ecosystem, easiest to hire for.
- **Bad:** rendering on the server costs compute on every request, which grows with traffic; heavy caching is required at scale. Next.js changes often (version 16 broke many older patterns). React Compiler makes builds slower.

### D4. Tailwind 4 with design tokens in CSS
Colors live as tokens in `apps/web/src/app/globals.css`. Two-way door.
- **Good:** one place to change a color. Very small CSS output.
- **Bad:** the tokens only exist on the web. When the mobile app starts, move them to a shared `packages/design-tokens` so both apps use the same values.

### D5. Route structure
Screens with the bottom navigation live in `src/app/(tabs)/`. Full-screen flows (business page, dish, checkout) will live outside it. Two-way door.
- **Good:** the bottom bar never flashes or reloads between tabs; full-screen flows get the whole screen.
- **Bad:** none significant.

### D6. Light theme only
Two-way door.
- **Good:** matches the brand (mainly white), less design and testing work.
- **Bad:** no dark mode. Because colors are tokens, adding it later is a contained change.

### D7. Money as whole numbers in the smallest unit, always with a currency
Decided by Edward, 2026-09-17 (was P4). Store GH₵12.50 as `1250` with currency `GHS`. Never decimals or floats. In Postgres: `bigint` for the amount plus a 3-letter currency code. One-way door.
- **Good:** no rounding errors (floats turn 0.1 + 0.2 into 0.30000000000000004). Ready for Nigeria (NGN) and francophone West Africa (XOF) from day one. **Also the fastest option**, which was Edward's concern: whole numbers are what processors calculate natively, a `bigint` is a fixed 8 bytes, while Postgres `numeric` decimals are variable length and slower to sum and sort. JSON carries them as plain numbers.
- **Bad:** every display needs formatting. Handled once in a shared money package with a cached `Intl.NumberFormat`, which costs microseconds per price.

### D8. Business links: `plazed.store/@kofisgrill`
Decided by Edward, 2026-09-17 (the `@` form) and 2026-09-18 (the domain). He first chose the plain `plazed.app/kofisgrill` form, then changed to the `@` form after seeing what the plain form costs. The domain `plazed.store` was bought on Namecheap on 2026-09-18. One-way door: once businesses print QR codes, neither the domain nor the format can change.

**The `@` in the path**
- **Good:** business names and app pages can never collide, so new app pages can be added forever without checking whether a business owns that name. Familiar from TikTok and Instagram. The `@` reads as "this is an account".
- **Bad:** two characters longer, and the `@` looks slightly technical to some people. Links must be written with the `@` everywhere (QR codes, posters, WhatsApp status).

**The apex is the real address, not `www`.** `plazed.store/@kofisgrill` is what goes on posters, stickers and QR codes; `www.plazed.store` works but redirects to it. Chosen by Edward, 2026-09-18, against Vercel's own recommendation of `www`.
- **Good:** the shortest link, which matters because the link is the product (D1). No `www` to read aloud in a market or on radio, and none to fit on a sticker. The bare domain also reads as an app rather than an old-style website, which is what Plazed replaces.
- **Bad:** by the rules of DNS the apex must point at a fixed IP address (an A record), while `www` could point at a name Vercel controls (a CNAME). That gives Vercel less room to move traffic for speed or to absorb an attack.
- **Why the bad side is acceptable:** it is reversible and the printed link is not. Moving DNS to Vercel's nameservers gives the apex the same flexibility later, for free, without changing a single printed link. Choosing `www` to gain that flexibility would freeze four extra characters onto every QR code forever.

- **Rules that follow:** usernames are lowercase letters, numbers, dots and underscores; compared without case; the business page route is `app/@[username]`-shaped, with the `@` matched as part of the segment (`app/[handle]` where `handle` starts with `@`), outside `(tabs)`. A short list of names is still reserved (`plazed`, `admin`, `support`) to stop impersonation, not to avoid collisions.

### D9. Two layouts: phone below 768px, laptop above it
Decided by Edward, 2026-09-18, after seeing the phone column stranded in white on a laptop. Below 768px: one column capped at 448px with the floating pill navigation. From 768px up: a left sidebar holding the wordmark and all four destinations, the pill hidden, and the Feed as a grid (2 columns, 3 from 1280px) with the business rails spanning the full row. Whole shell capped at 1280px. Two-way door, but every screen built from now on carries the cost.

**Amended by Edward, 2026-09-19:** the laptop gets a top bar like Shopify's admin. Logo left, search field centre, Orders and Profile icons right. The sidebar now holds only Feed and Favourites. Good: search is always one keystroke away on laptop, and the sidebar is free for Home's sections. Bad: phone and laptop now place Orders, Profile and Search differently, so every future nav change is made in two places (`bottom-nav.tsx` and `top-bar.tsx`), and the search field has no results page behind it until Search is built.
- **Good:** a laptop visitor sees a real desktop app, not a phone screenshot surrounded by white. This matters because shared business links are the product (D1, D8): someone sent `plazed.store/@kofisgrill` at work opens it on a laptop, and the page has to look like a real business, not a broken one.
- **Bad:** every screen from now on has to be designed and checked at two widths, which roughly doubles the design work for the rest of the build. Edward was told this cost and chose it anyway. Two smaller consequences: the Feed's post and rail order was designed for one column, so at 3 columns the first row can leave an empty cell; and the rails scroll by swipe, which a mouse cannot do, so on a laptop they need the "All" link or a trackpad.
- **Alternative rejected:** keeping the phone column and putting it on a cream canvas. Far cheaper and no per-screen cost, but Edward wanted the finished desktop look.

### D10. One business per order
Decided by Edward, 2026-09-18. An order holds food from exactly one business. Adding at a second business asks before clearing the first. One-way door once orders and payments exist: splitting one payment across businesses later would reshape the order, payment and payout models.
- **Good:** the money goes straight into that one business's own account, which is the core of Plazed, so one order is one payment to one payee. No splitting a charge, no partial refunds across kitchens, no food arriving from several places at different times. It is how every food app works, so customers already expect it.
- **Bad:** a customer who wants jollof from one place and a smoothie from another has to place two orders and pay two delivery fees.
- **Where it lives:** `src/lib/cart.ts` (`wouldReplace`, `addToOrder`), so the rule is enforced in one place and moves with the shared package (P2).

### D11. The open order is kept in the browser until sign-in exists
Decided 2026-09-18 as part of step 5. Two-way door: it is replaced by a server-side order once sign-in and a database exist (after step 6).
- **Good:** no account needed to start ordering, so someone arriving from a shared link can fill an order immediately. Every page stays statically rendered. Two tabs stay in step through the browser's storage event.
- **Bad:** the order is tied to one browser on one device; it is lost if the browser's storage is cleared and does not follow the customer to another phone. Anything read back out is treated as untrusted and cleaned (`parseOrder`), because it can be edited by hand. **Prices are never taken from the browser**: only dish ids and quantities are stored, and totals are always worked out again from the menu, so an edited order cannot change what anyone pays.

### D12. Plazed installs as a PWA; app stores come after
Decided by Edward, 2026-09-19. Added to the home screen, Plazed opens full screen as its own app (`display: "standalone"` in `src/app/manifest.ts`), not as a browser tab. Native apps on the App Store and Play Store come when the product is built (D1). Two-way door.
- **Good:** feels like an app with no store approval, no store fees and no install size; updates reach everyone the moment they deploy. It is the path to order notifications: web push works on Android and, per the Next.js 16 PWA guide, on iPhone from iOS 16.4 but only for apps added to the home screen. Browsers offer to install without offline support, so none is needed yet.
- **Bad:** in app mode there is no browser back button and no address bar. Every screen needs its own way back, and customers cannot copy a business's `@username` link, so a Share button is needed. iPhone never prompts to install; customers must find Share, then Add to Home Screen, so an iPhone only install hint is needed. Web push on iPhone is less reliable than native push, which is part of why native apps still come later.
- **Rolled out in steps:** (1) app mode and the iPhone name and status bar, done 2026-09-19; (2) order notifications with step 6; (3) an offline copy of the app shell for weak connections. The Share button and the iPhone install hint are screens, so their layout waits for Edward.
- **Update 2026-09-19:** the Share button is built, next to Add to Favourites on the business page (Edward's placement). It opens the phone's own share menu, or copies the link where there is none, and always shares `https://plazed.store/@username` (the apex, per D8) whatever address the app was opened on. The iPhone install hint is shelved by Edward for now. The installed app now opens on a red screen with the icon instead of white (see `docs/design/theme.md`).

### D13. The business confirms an order before the customer pays, unless it turns on auto confirm
Decided by Edward, 2026-09-19. The customer taps Place order, the business confirms, then the customer pays. A business can switch on **auto confirm** in its settings: then Place order goes straight to payment with no waiting. Two-way door.
- **Good:** nobody pays for food that has run out, so there are almost no refunds, which are slow and costly with mobile money. Busy, reliable businesses skip the wait with auto confirm.
- **Bad:** a slow business keeps the customer waiting, so an unconfirmed order has a time limit: 5 minutes (Edward, 2026-09-19), then it cancels and the customer is told. An order now has more states (placed, confirmed, paid, expired), which the order rules and tracking must handle. A business with auto confirm on must keep its menu honest about what is available.
- **Wallet (paying automatically from money kept in the app):** an idea only, no decision (Edward, 2026-09-19). Before it is ever built: a stored balance means Plazed holds customer money, which likely needs a Bank of Ghana licence (see O2) and runs against money going straight to the business.

### D15. Browse freely on the web; sign in first in the installed app
Decided by Edward, 2026-09-19. How people sign in (O1) is still open; this decides when.
- **Web, phone and laptop:** anyone can open Plazed and look at everything (Feed, businesses, menus, dishes) without an account. Sign-in appears only when they do something that needs one: placing an order, adding to Favourites, messaging a business.
- **Installed app:** only the App Store and Play Store apps that come later (D1) put a sign-in screen first (Edward, 2026-09-20).
- **The home screen web app asks too, for now** (Edward, 2026-09-20), so the screen can be tested on a real phone before the store apps exist. Until accounts work, closing it lets the customer into the app. `src/components/signin/app-gate.tsx`.
- **The same sign-in screens on both.** Edward will send their layout and steps.
- **Good:** a shared `plazed.store/@name` link opens straight to the menu with no wall, which matters because most people arrive from shared links. Someone who installed the app has already chosen Plazed, so asking up front costs little and every later action just works.
- **Bad:** two entry behaviours to build and test. Asking for sign-in before someone has seen anything can lose people who install out of curiosity.

### D17. Customers have no username; `@names` belong to businesses only
Decided by Edward, 2026-09-21, replacing his earlier reference that asked customers for one. Signing up asks for the name, the birthday and the terms, and that is all. A username is asked for later, and only from someone creating a business inside the app, where it is the business name and its `@username` together.
- **Good:** one screen fewer between a hungry customer and their food, which is where people give up. No customers sitting on names businesses want, and no reserved list needed for millions of customers. `plazed.store/@name` keeps meaning "a business" (D8).
- **Bad:** customers cannot be linked to or shared by name, so anything later that points at a person (sharing an order, messaging) needs its own way to name them. If customer profiles ever become public, this has to be revisited.
- **Birthday** stays, with **no minimum age** (Edward, 2026-09-21): any real date in the past is accepted. Under Ghana's Data Protection Act (O5) the screen still says why it is asked for, which is now only the treat on the day. Selling anything age limited later, such as alcohol, means adding an age check here.

### D18. Signing in with Google or Apple skips the code; the phone number alone does not
Decided by Edward, 2026-09-21. Everyone gives a phone number, because orders need one. Someone who came through Google or Apple is not sent a code, since Google or Apple has already proved who they are; that is the whole point of those buttons. Someone signing in with their number alone gets the six digit code (O1).
- **Good:** two taps instead of four for most people, and it gives the Google and Apple buttons a reason to exist. Fewer codes sent means a smaller bill (O1).
- **Bad:** the phone number on a Google or Apple account is **unverified**, so a typo, or somebody else's number, goes unnoticed until a rider calls it. Guard against it: check the number's shape, block a number already held by another account, and ask for a code the first time a number is used for delivery or a refund. A stolen Google account also opens Plazed, which a code would have caught.
- The field carries a **country selector** (flag, dialling code, tap to change) and opens on Ghana. The list is searched by typing a name or a code, never scrolled through (Edward). Codes come from libphonenumber metadata, names from the browser, flags from the country code, so no images are needed (`src/data/countries.ts`).

---

### P5. Database: PostgreSQL, hosted on Supabase
**Decided** (Edward, 2026-09-21). Postgres was the recommendation from 2026-09-17; the provider was settled on 2026-09-21. Fable was unavailable (2026-09-17); the prompt is kept at `docs/prompts/fable-database.md` if Edward wants a second opinion later.
- **Good (Postgres):** proven at very large scale, handles money safely (transactions), has geographic queries (PostGIS) for "near me", full-text search to start with, and every managed cloud offers it. Tens of millions of users fit on Postgres with read replicas and caching if the busy paths (feed, menus) are cached.
- **Bad (Postgres):** one database eventually hits limits on writes. Plan: split data by country or region when needed (UUIDv7 and per-business data make this possible). Distributed databases (CockroachDB, Spanner) avoid this but cost more and are slower to build with now.

**Provider: Supabase.** Neon was the alternative and lost on two counts. Prices and limits checked 2026-09-21 on both companies' own pages.
- **Cost crosses over against Neon.** Neon is cheaper while the database is idle, because it sleeps: roughly $13 a month against Supabase's $25 at launch traffic. But Neon's Scale plan doubles the compute rate ($0.106 to $0.222 per CU-hour) and charges egress above 500GB, so once the database is busy all day the flat instance wins. At roughly 20,000 orders a day the estimate is about $706 a month on Neon against about $406 on Supabase. That estimate rests on a guess at how much compute those orders need and could be out by double either way; at that size the database bill is small next to payment fees, and whether the Feed is cached matters more than the provider.
- **The free tier has to carry us until the first real paid order, and Supabase's does.** Supabase Free runs 24 hours a day with no compute-hour limit: 500 MB of database (about 500,000 orders, since photos are not in the database) and 5 GB of egress (roughly 8,000 API calls a day). Neon Free gives 100 CU-hours, and since its smallest compute is 0.25 CU that is about 400 awake hours out of a 730 hour month; when they run out Neon **suspends the compute until the next month**, taking the app down mid-month with orders in it. Neon Free also cannot turn off sleeping, so customers pay a cold start after every quiet spell.
- **Edward already runs one Supabase project** and Free allows two active, so Plazed is the second and there is no spare project for staging.
- **Trigger to start paying: the first real paid order, not a size limit.** Free has no backups, and once real money is involved losing the database means losing trust. Pro is $25 a month and is a button, not a migration.
- **We use Supabase's Postgres and nothing else.** No Supabase Auth (D16 and O1 need a WhatsApp code, and Supabase Auth cannot send one without a paid Twilio account, so it does not solve our sign-in anyway), no row level security (business rules live in our own packages behind our own API, P2), no Supabase client library in app code, no Edge Functions. Photos go to a CDN (P7), not Supabase Storage.
- **Bad:** we pay for a bundle we mostly do not use, and we give up Supabase Realtime, which would have given live order status (O3) cheaply. If we ever decide those extras are worth it, that is a new decision, not a drift.

- **Live since 2026-09-21:** project in eu-west-1 (Ireland) on PostgreSQL 17.6, schema applied, daily `pg_dump` to Edward's machine because the free plan has no backups.
- **The certificate gap is closed (2026-09-21).** Supabase's root is not signed by a public authority, so connections used to be encrypted without checking who was on the other end. Their root now ships with us (`packages/db/src/ca.ts` for the app, `packages/db/certs/` for `pg_dump`) and `rejectUnauthorized` is on, so an unverifiable certificate is a refused connection. Two things were found doing it, both recorded in `tasks/lessons.md`: `pg` lets a connection string's `sslmode` overwrite the certificate authority we pass in, and `pg_dump` defaults to libpq's `sslmode=prefer`, which accepts any certificate it is handed. Both are now impossible: TLS settings are stripped out of the connection string, and `pg_dump` is given `verify-full` with our root. Proven with `npm run check:ssl --workspace @plazed/db`, which fails if a connection is ever accepted without our certificate.

**Door:** one way on the data model and queries, two way on the provider.
**Trigger:** when Feed reads swamp one database and need a read replica; when writes outgrow one country and data has to be split by region.
**Cost then:** weeks to add a replica if reads and writes are mixed together in the code; a rewrite to split by region if records carry database-generated sequential IDs.
**Guard now:** reads and writes are separate functions from day one, both pointing at the same database for now; UUIDv7 (P3) with no database sequence in any URL, payment reference or log; no query that joins across businesses; migrations are plain `.sql` files in the repo that run against any Postgres, and development runs against a local Postgres so nothing Supabase-specific can creep in; the pooled connection string from the first line of code, because serverless functions open far more connections than a small instance allows; a daily `pg_dump` while we are on the free tier.

### P2. Business logic lives outside Next.js, behind a versioned API
**Decided** (Edward, 2026-09-21). The rules for orders, payments, menus and feeds go in framework-free packages under `packages/`. They are exposed through a versioned HTTP API (`/v1/...`) that both the web app and the future native app call. Start as **one deployable service (a modular monolith)**, not microservices.
- **Good:** the native app gets the exact same behavior as the web. Parts that get busy (feed, orders) can later be split into their own services without rewriting them. Easy to test without a browser.
- **Bad:** slightly more structure up front than putting logic straight into Next.js Server Actions. Next.js Server Actions stay only as thin callers.

**Door:** one way in practice. Moving logic out later means rewriting it.
**Trigger:** when the native app is built (D1), and again when one part of the system needs to scale on its own.
**Cost then:** a rewrite of the order, payment and menu rules, with two versions of the same rules live at once while it happens. That is the expensive kind of bug: the web app and the phone app disagreeing about what an order costs.
**Guard now:** no rule ever lives in a React component, a Server Action or a route handler. Route handlers parse the request, call a package, and format the reply. `src/lib/cart.ts` was already written this way in step 5 and moves into a package.

### P3. IDs: UUIDv7 for every record
**Decided** (Edward, 2026-09-21).
- **Good:** can be created anywhere (server, or the phone while offline) without asking the database. Time-ordered, so database indexes stay fast. Safe to split data across databases later. Doesn't reveal how many orders or customers exist, unlike 1, 2, 3.
- **Bad:** larger than numbers (16 bytes) and not readable. Customers and businesses see short human codes instead (for example order **#A7K2**), unique per business.

**Door:** one way. IDs end up in URLs, logs, payment references and other companies' systems, so they cannot be swapped once they are out there.
**Trigger:** when data is split by country or region (P5), and when the native app has to create records while offline.
**Cost then:** a rewrite. Sequential IDs collide the moment two databases both hand out number 5, and there is no safe way to renumber records that payment providers and customers already hold.
**Guard now:** UUIDv7 on the very first table, generated in our code rather than by Postgres, so nothing ever depends on the database being the one to hand out an ID. No `serial` or `bigserial` column anywhere.

### P11. One business core, one body per kind of business
**Decided** (Edward, 2026-09-22). Plazed is not only food: it replaces the website for small businesses generally, and a tailor, a pharmacy and a waakye joint are not the same shape. Raised by Edward: the username and business name are common to all, but the page after that depends on what the business is.

**Food only is built. One seam goes in now.**
- **Shared by every business, whatever it sells:** owner, name, `@username`, area, cover photo, description, whether it delivers and for how much, open or closed, draft or published, its posts. One table, one setup flow, one page shell.
- **Per kind:** food has categories, dishes and prices in their own tables, its own setup step and its own page body. A tailor would get a `services` table, step and body **beside** the food ones, never instead of them.
- **`kind` exists from the first migration**, set to `food` for everything. It decides only two things: which setup step follows the common ones, and which body renders. A business cannot invent one.

**`kind` and `category` are different things**, and merging them is the trap. `kind` is structural, a short list we control, and drives layout. `category` is what the business calls itself ("Chop bar", "Tailor", "Pharmacy"), and drives search and browsing. Confuse them and you get either a layout per cuisine, or a search that cannot tell a barber from a bakery.

**Delivery is a capability, not a kind.** A boutique delivers, a barber does not. So it belongs to the business, not to the food module.
- **Good:** food gets a screen built for food rather than a generic one, which is the whole reason to use Plazed instead of a website. The shell, posts, sign-in, favourites and sharing are written once.
- **Bad:** each new kind is real work rather than configuration, and the Feed card will need a variant per kind, since "GH₵16, 30 to 40 min" means nothing for a tailor.
- **Rejected: a generic system of flexible fields with the page driven by configuration.** That builds a website builder instead of Plazed, makes every screen handle every shape, and makes food worse because nothing about it is specific.

**Door:** two way for adding kinds, one way for the split itself.
**Trigger:** the first business that is not food.
**Cost then:** a new table, setup step, page body and Feed variant. Days. Without `kind` and a genuinely shared shell it is instead a rewrite of the business page plus a migration guessing what every existing row is.
**Guard now:** `kind` on the first migration with a check constraint, so the list stays ours; nothing food-specific on the `businesses` table; delivery modelled as a capability; the page already splits into `business-cover.tsx` (shared) and a body, which is why this costs almost nothing today.

### P12. The catalogue lives in Postgres, and business pages stay static
**Decided** (Edward, 2026-09-22). Businesses, posts and menus move out of TypeScript files into the database, because "create a business" is meaningless while businesses are hand-typed objects.

**Business pages keep prerendering to static HTML and regenerate when their business edits.** Reading from the database happens at build, and an edit revalidates that one page.
- **Good:** `plazed.store/@kofisgrill` stays instant HTML on a cheap phone over slow 3G, which is what D8 and O6 are for. Shared business links are the product, so this is the one page that must not get slower.
- **Bad:** the build now needs the database, so a database outage breaks a deploy. Editing costs a page rebuild rather than being instantly live. More moving parts than rendering per request.
- **Rejected: render every business page per request.** Simpler, and it trades away the only thing Plazed cannot afford to be slow at.
- **Not adopted: Next.js 16 Cache Components** (`cacheComponents: true`, with `use cache` and `cacheLife`). It is opt-in, it replaces the route segment configs this app already uses, and its own documentation treats adoption as a guided migration. Worth revisiting on its own, not folded into this.

**Ids change.** The seeded `b01` and `d101` become UUIDv7 (P3). Usernames do not change, so no link breaks. An order saved in a browser holds a business id, so a saved order from before this is dropped rather than shown against a business that no longer exists.

**Door:** one way on the data model, two way on the rendering.
**Trigger:** when a business edits its own menu and expects to see it live; when the number of businesses makes building every page at once too slow.
**Cost then:** switching rendering later is a page-level change, not a rewrite, which is why this half is cheap.
**Guard now:** reads go through `@plazed/db` like everything else (P5), so nothing in a component knows where a menu came from; money stays integer minor units (D7); ids are UUIDv7 generated in our code (P3).

## Proposed (recommended, needs a yes)

### P10. Customers have no username. Settled: D17 stands
**Decided** (Edward, 2026-09-22): "the customers do not need usernames, we have settled on this."

So `plazed.store/@name` means a business and only ever a business (D8, D17). There is one namespace, businesses own it, and no customer can ever take a name a business wants. Nothing was added to the schema while this was open, so there is nothing to unpick.

**What follows from it, which is why it mattered:**
- **Customer profiles are not public.** Nothing can point at a person, so there is no page to share and nothing to follow. The `@username` and **followers count** from the Profile header Edward picked on 2026-09-21 are therefore off, and **Share profile** has no target: a customer profile is an account, not a page. Favourites remains the customer-to-business relationship, and followers stay a business-side idea.
- Anything later that needs to name a person (sharing an order, messaging a business) needs its own way to do it, and it will not be a handle. D17 already said so.
- The username screen in slice 2 is for businesses only, and it is the one place a handle is claimed.

The thinking that was under this decision is kept below, because the namespace question is the part that would have been expensive and it is worth knowing it was considered.

Raised 2026-09-21. Edward chose a Profile header carrying a photo, an `@username`, a location, a joined date and a **followers** count. D17, decided the same day, says customers have no username precisely so that `plazed.store/@name` keeps meaning "a business" (D8). Its own downside line says: "If customer profiles ever become public, this has to be revisited." This is that moment, so it is written down rather than built quietly.

The Profile screen is built and live with everything that is real today (avatar initials, name, phone, joined date, the two buttons, and the Menu). The three fields below are not invented in the meantime, because the product rule is that everything looks real and a made up handle is the opposite.

**What each one actually needs:**
- **`@username`**: a column, a uniqueness rule, and an answer to the namespace question below. Cheap as a column, expensive as a decision.
- **Followers**: a way for one person to follow another, which does not exist. Favourites is a customer following a *business*, which is a different relationship and already built. A customer's follower count implies customer to customer following, a privacy model, and a blocking story.
- **Location**: a column, and under Ghana's Data Protection Act (O5) a stated reason on the screen that asks for it.

**The namespace question, which is the only expensive part.** Three ways:
1. **One namespace, first come first served.** A customer could take `kfc`, and every business signing up has to lose a name to a customer who is not using it. Reserved lists for millions of customers is the thing D17 was written to avoid.
2. **Two namespaces (recommended).** Businesses keep `plazed.store/@name`, which is the product. Customers get a handle that lives somewhere else, for example `plazed.store/u/name`, so the same word can be a customer and a business without collision.
3. **Display handle only, not a link.** Customers pick a handle shown on their own Profile, and nothing points at them. No collision, and no public page either, which makes the followers count meaningless.

- **Good (2):** D8 and D17 both survive. Shared business links keep working exactly as they do, and a customer handle can never take a business name.
- **Bad (2):** two URL shapes to explain, and a customer profile that is not at the "nice" address. Anyone expecting `plazed.store/@kofi` to be a person will be surprised.

**Door:** one way. Handles end up in URLs, in shared links, in screenshots and in people's memory.
**Trigger:** the first customer handle that collides with a business name, and the first shared link to a customer.
**Cost then:** a rewrite of the link scheme, which is the product. D8 says shared business links are the thing Plazed sells; changing what `/@name` means after businesses have printed it is not a migration, it is breaking every link that exists.
**Guard now:** nothing has been added to the schema. `accounts` has no username and no location column, so there is no half-built version of this to unpick. The Profile screen shows only what it holds, so choosing option 2 or 3 later costs a migration and a component, not a rewrite.

### P6. Feed built per area, not per user, at first
Food is local, so the Feed is built for a map area (a geographic cell around the customer), ranked by recency, popularity and distance, and cached. Two-way door.
- **Good:** thousands of customers in the same area share one cached feed, so it stays cheap and fast at huge scale. Simple to build.
- **Bad:** less personal. A per-user ranking service can be added later on top of the same data.

### P7. Images go straight from the phone to storage and are served by an image CDN
Businesses upload photos directly to object storage with a signed upload link; photos are resized and served by a CDN. They never pass through our servers. Two-way door. **Needed before businesses upload their own photos.**
- **Good:** app servers don't carry heavy image traffic. The CDN sends small, phone-sized images, which saves customers' data.
- **Bad:** one more vendor. Options: Cloudflare R2 with Cloudflare Images (no bandwidth fees, recommended), AWS S3 with CloudFront, or Cloudinary (easiest, most expensive at scale).
- Note: Next.js's built-in image optimizer runs on our servers; at scale it should be pointed at the CDN instead.

### P8. Hosting: Vercel to start, no Vercel-only features
Two-way door, as long as the rule holds.
- **Good:** zero setup, preview links for every change, fast.
- **Bad:** costs rise steeply with traffic. Keeping to standard Next.js features means the app can move to containers on AWS or GCP, or to Cloudflare, when the bill justifies it. Latency from Accra to each host's nearest region has not been measured yet.
- **The free plan cannot be used at launch.** Checked 2026-09-18: Vercel's own docs state the Hobby plan "restricts users to non-commercial, personal use only" ([Hobby plan](https://vercel.com/docs/plans/hobby)). Plazed takes money, so it needs Pro at $20 per developer per month before launch. The Hobby ceilings would bite anyway: 100GB data transfer, 1M edge requests and 5,000 image transformations per month, and a photo-heavy food app spends image transformations quickly (this is also why P7 moves images to a CDN). Vercel DNS and nameservers are free on every plan and are not part of this cost.

---

### P9. The phone app rebuilds the screens; only rules, words and tokens are shared
Raised by Edward, 2026-09-21: if the phone app has the same screens, why are the screens not in `packages/` with everything else that is shared?

Because a screen cannot cross. On the web a screen is `<div>` and CSS classes; in React Native it is `<View>` and `<Text>` with styling that only resembles CSS. The layout is shared as an idea, never as code. What does cross: the rules, the data shapes, the words on screen, and the colours and spacing numbers.

The alternative is real: build everything in React Native and export the website from it, so both apps share screens. It was not taken.
- **Good (rebuilding):** the website stays plain HTML that arrives instantly on a cheap phone with no JavaScript needed to read a menu, which is what D8 and O6 are for. Shared business links are the product, so the web client is the one that must not be compromised. Link previews and search engines keep working.
- **Bad (rebuilding):** every screen is built twice, so the phone app is months of work rather than weeks, and the two can drift apart in small ways (a button that dims on one and not the other) unless someone keeps checking.
- **Rejected alternative (React Native everywhere):** one set of screens, but a business link would ship a large bundle and render after it arrives instead of being HTML already. That trades the one thing Plazed cannot afford to be slow at.

**Door:** one way. Going the other way later means rebuilding the web app, not adding to it.
**Trigger:** when the phone app is started (D1), and sooner if we ever want one team to ship both at once.
**Cost then:** a rewrite of the web app's screens, and the loss of static business pages while it happens.
**Guard now:** everything that can cross already lives outside the screens: rules in `packages/core` and `packages/auth`, data access in `packages/db`, colours and spacing as tokens in `globals.css` rather than typed into each component, and the words kept in the component that shows them rather than buried in logic. Components stay small and say nothing about where their data came from, so the phone versions are a translation rather than a redesign.

## Open (decide before the step that needs it)

### D16. The account is a phone number; email is collected for receipts
Decided by Edward, 2026-09-20. One account per phone number, used for both Create account and I have an account. An email address is collected as well, for receipts and order updates. How the number is verified is O1.
- **Good:** every order needs a phone number anyway (the rider calls it), WhatsApp and mobile money are both tied to it, and there is no password to forget. One identity means no duplicate accounts for the same person.
- **Bad:** people change numbers, so changing the number on an account has to be built carefully (it is the identity). Email adds a step when creating an account.
- **Email is not verified at sign-up** (proposed): asking for a code from two places would lose people. Receipts go to it, and the first receipt carries a confirm link. Nothing breaks if it is wrong, so it can be fixed later in Profile.
- **Apple and Google buttons** are on the second screen (Edward, 2026-09-20). Apple is shown but switched off until there is an Apple developer account. Google can be wired up (Edward has a Google console account); it fills in the name and email, but the account is still the phone number, so there are no duplicate accounts.
- **No third button.** Edward asked whether WhatsApp should take the third slot of his reference. It should not: WhatsApp is how the code reaches the phone (O1), not a separate account, so it would only confuse. Two buttons, Apple and Google.
- Storing an email is personal data under Ghana's Data Protection Act (O5): say what it is used for on the screen where it is asked, and never send marketing to it without a separate yes.

### O1. Sign-in codes go by SMS through Arkesel
**Decided** (Edward, 2026-09-21): drop WhatsApp, use real SMS verification. Built the same day.

There is no free option. Someone always pays the mobile network, and every "free tier" on offer is a handful of test messages. Prices checked live on 2026-09-21:

| Provider | Per SMS to Ghana |
|---|---|
| Arkesel, bulk SMS endpoint | GH₵0.0219 to GH₵0.0310, cheaper with more credit |
| Arkesel, their own OTP product | GH₵0.035 per verification |
| mNotify | about GH₵0.035 (third-party figure, not from mNotify) |
| Twilio | $0.3741 per segment, at least 50 times more |

**Arkesel's bulk SMS endpoint, not their OTP product.** Their OTP product generates, stores and checks the code for GH₵0.035. All of that already exists in `@plazed/auth` and `@plazed/db`, where the code is stored only as an HMAC and the attempt limits live. Using theirs would mean paying more to hand a third party the one secret that opens an account.

- **Good:** cheapest verified option, direct Ghanaian carrier connections, no dependency on Meta's business verification or template approval, and one code path instead of two. Arkesel is ISO 27001 certified, which matters for O5.
- **Bad:** every sign-in costs money, where the WhatsApp path would have been free for most. At GH₵0.025 a code, 100,000 sign-ins is GH₵2,500. One provider means one point of failure until a second is added, and a sender ID has to be registered with Ghana's networks before anything delivers.
- **What we gave up.** WhatsApp authentication templates would have been free for service conversations that the customer starts (Meta made those free on 2024-11-01), but it needed Meta business verification, a sender number and an approved template, all on Meta's review timetable, to save money at volumes Plazed does not have yet. The interface leaves the door open: it becomes a second implementation next to `arkesel.ts` when the volume justifies the setup.
- **Two-way door**, deliberately. Everything above `packages/notify` talks to one function type (`SmsSender`), so changing provider is a new file and one environment variable. Per Edward's rule that only expensive changes get the four lines, this gets none.
- **Needs Edward:** an Arkesel account with credit, and the sender ID "Plazed" registered. Registration is the slow part, reported as 3 to 5 business days up to 4 weeks, so it starts before anything else.

Earlier prices, checked 2026-09-17, kept for the record:
- Arkesel OTP (Ghana): GH₵0.035 per code ([arkesel.com/pricing](https://arkesel.com/pricing/)).
- Firebase phone sign-in: first 10 SMS per day free, then paid per SMS by country; needs the paid Blaze plan ([Identity Platform pricing](https://cloud.google.com/identity-platform/pricing)). Ghana rate not confirmed.
- WhatsApp authentication templates (business sends the code): paid per message by country; Ghana is in Meta's "Rest of Africa" group. Exact rate not confirmed ([Meta pricing](https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing)).

~~**Proposed approach (free for most sign-ins):** verify with WhatsApp, customer sends first, with SMS as the fallback.~~ **Withdrawn 2026-09-21.** Two of its five points still stand and are built:
- **Ask only at checkout, and keep people signed in for months** (D15), so most visits need no code at all. This is what keeps the bill small, more than the price per message does.
- **Rate limits per phone number and per address from day one.** Built: one tap cannot send two messages (60 second wait), one number cannot pull more than 5 codes an hour, one address no more than 20, and 5 wrong guesses kill a code. A robot asking for codes is a bill, not just noise.

### O7. Delivery: who is responsible
Edward, 2026-09-19: the customer must do nothing except order and receive the food, seeing only the delivery fee before placing the order (like KFC). **And Plazed must not be responsible for the delivery.** Plazed has no riders and no courier company. An earlier version (D14, Plazed books and pays the courier) was withdrawn the same day because it made Plazed responsible.
Options:
- **A. The business is responsible; Plazed books the rider for it (recommended).** When a business joins, it chooses how it delivers: its own rider, or a courier account (Yango Delivery first) connected to Plazed. When an order is paid, Plazed's system books the rider automatically on the business's behalf. The delivery fee is the business's own setting (by distance), paid to the business with the food money, and the business pays its rider or courier. Plazed's terms say delivery is between the business and the customer.
  - **Good:** Plazed carries no delivery liability, no fee risk and holds no delivery money; no split payment needed; matches "money goes to the business". The customer still sees only a fee.
  - **Bad:** each business must set up delivery when it joins; delivery quality varies by business; customers will still blame Plazed for late food, so Plazed needs ratings and a way to pause businesses that deliver badly. Needs a courier whose API allows booking on a business's own account.
  - **Edward's objections (2026-09-19), so A is not accepted:** most businesses have never had online ordering or delivery; asking each to open and connect a courier account is friction that will stop them joining. And payments settle to the business later (Paystack does not pay out the same day), but riders expect to be paid on the spot.
- **Ideas to weigh when this is picked up again:** (1) the business pays the rider at pickup from its own cash or MoMo, as many already do today, and the delivery fee reaches it with the food money at settlement; (2) a payment company that pays riders out instantly from the customer's payment (needs checking: which Ghana providers offer instant MoMo payouts, and at what cost); (3) Plazed holds one master courier account and bills businesses, which removes business setup but moves Plazed towards responsibility.
- **Status: on hold (Edward, 2026-09-19).** Discuss again before any delivery code.
- **B. Plazed contracts the courier (the withdrawn D14).** Simplest for businesses, but Plazed is responsible, carries fee risk and needs split payments.
- **C. Pickup only at first.** No delivery problem at all, but it breaks "just get their food".
- **Tracking (Edward, 2026-09-19):** a status line with no map at launch: Confirmed, Being prepared, On the way, Delivered, each with a notification. A live map only if the courier's API gives rider location.

### O2. Payments
See `docs/planning/02-decisions-and-open-questions.md` (payment company and account setup options A and B). Option B needs legal advice about Bank of Ghana licensing. Whatever is chosen: every payment call must be **idempotent** (safe to retry without charging twice), and payment status must come from the payment company's webhook, never from the phone.

### O3. Live order status
Options: polling (simplest), server-sent events, or a managed realtime service (Ably, Pusher). Two-way door. Start with polling or server-sent events.

### O4. Search
Start with Postgres full-text search. Move to a search engine (Typesense, Meilisearch or OpenSearch) when needed. Two-way door.

### O5. Data protection law
Ghana's Data Protection Act, 2012 (Act 843) requires organizations that process personal data to register with the Data Protection Commission. Other West African countries have their own rules, some with data residency requirements. Needs legal confirmation before launch; it can affect where the database is hosted when expanding.

### O6. Performance budget for low-end phones
Proposed rule: the Feed must load usefully on a low-cost Android phone over a slow 3G connection, with a small JavaScript budget per page. Needs Edward's agreement so it guides every future screen.
