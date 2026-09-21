# Status

Last updated: 2026-09-19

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
- **Nothing is saved and nothing is checked yet.** Six digits in the boxes move straight on to the name screen, because there is no account to check the code against. Identity is D16 (phone number, plus an email for receipts), when sign-in is asked for is D15, how the code is sent is O1, and who skips it is D18.
- **Still needed from Edward:** the support WhatsApp number (`src/data/support.ts`); the Terms of Service, Privacy Policy and Community Guidelines (listed on the terms sheet, opening nothing); where the email for receipts is asked for; artwork per setup screen (they all use the app icon).

## Next chat: start here
1. **Make sign-in real.** Every screen exists and nothing is stored. In order: decide the database (P5, Postgres recommended, provider open), build accounts behind a versioned API (P2), then WhatsApp first with SMS fallback (O1) and the rules in D18. Only then do the terms, the email for receipts and Google sign-in matter.
2. **Step 6, checkout and order tracking.** Edward's direction (2026-09-19): delivery address from the phone's location or typed in; checkout fields as proposed (phone, note, payment method, Pay). Order flow is D13: the business confirms, then the customer pays, unless the business turns on auto confirm; unconfirmed orders expire after 5 minutes. My checkout and tracking sketches are still unapproved, so the screens need Edward first (lessons.md). Payment is O2; an order must be idempotent and its paid status must come from the payment company's webhook, never from the phone.
3. **Delivery (O7) is on hold** and blocks a real order. The customer must see only a fee, riders want paying on the spot, and Plazed must not be responsible. Options and the ideas left to weigh are in the decision.
4. **Smaller, waiting on Edward:** a Message button next to Add to Favourites and Share (needs sign-in and a chat screen layout); business creation inside the app, where a business picks its `@username` (D17).

## Waiting on Edward
1. **Sign-in: the screens after the first one** and how they flow (Edward, 2026-09-20). Also the wording of the line on the first screen.
2. **Step 6:** delivery (O7) is on hold; approval of the checkout and tracking sketches; payment company (O2) still open. The wallet is an idea only, no decision (D13).
3. **Feedback on the Feed, Favourites, the business page and the cart** as built
4. **Sign-in odds and ends:** the support WhatsApp number (`src/data/support.ts`, the Get help button is hidden without it); the real Terms of Service, Privacy Policy and Community Guidelines (the rows are listed but open nothing); where the email for receipts is asked for (D16 says it is collected, but it is not in Edward's screens); artwork for each setup screen (they use the app icon for now).
5. Exact hex codes for cream and red (current ones are estimates)
6. Proposed decisions P2, P3, P6, P7, P8 in `docs/architecture/decisions.md`
7. P5 (database): Fable is unavailable; decide before sign-in and real data

## Next (agreed build order)
1. ~~App shell, theme, bottom navigation~~ (done)
2. ~~Feed~~ (done, pending Edward's feedback)
3. ~~Favourites list~~ (done, pending Edward's feedback)
4. ~~Business page and menu~~ (done, pending Edward's feedback)
5. ~~Dish panel and cart~~ (done, pending Edward's feedback)
6. Checkout and order tracking
7. Search and profile

Sign-in and a real database come after step 6. Until then the app runs on starting data.

## Known issues
- **Moving out of OneDrive.** 10 projects were moved to `C:\Users\HP\All Projects` on 2026-09-17, then PLAZED. `Html Projects` is still in OneDrive: 663 files (3.3 GB, mostly .MOV videos) are cloud-only, and OneDrive stopped downloading them (no network traffic for 20 minutes). To finish: in Explorer, right click `OneDrive\All Projects\Html Projects`, choose "Always keep on this device", wait for the download, then move the folder. Moving out of OneDrive removes the cloud copy, so set up git plus GitHub for backup.
- **Domain: `plazed.store`**, bought on Namecheap 2026-09-18 and live the same day. Verified from outside Vercel: `plazed.store` serves the app (200), `www.plazed.store` returns a 308 to it, certificate issued on both. The apex is the real address, so business links are `plazed.store/@kofisgrill`; see D8.
  - Namecheap (Advanced DNS): A record on `@` = `216.198.79.1`, CNAME on `www`. Both values come from the Vercel domain card and are per project now, not the old shared IP. Namecheap's default `www` parking CNAME and `@` URL Redirect had to be deleted first.
  - Loose end: the `www` CNAME still resolves to `plazed.vercel.app` instead of the project's own CNAME target. It works, because `www` only needs to reach Vercel to redirect, but it breaks if the Vercel project is ever renamed. Swap it for the value under "View DNS configuration" on the `www.plazed.store` row.
- Deployed at `https://plazed.vercel.app` (Vercel, auto-deploying from `main`).
- Git: `https://github.com/Edfrvr/Plazed.git`, branch `main`, first commit pushed 2026-09-17. The `unrelated/` folder (an old launch video project) is ignored and not pushed.
