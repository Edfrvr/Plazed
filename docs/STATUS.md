# Status

Last updated: 2026-09-18

## Built
**Step 1: app shell (web)**
- Workspace root with npm workspaces (`apps/*`, `packages/*`)
- `apps/web`: Next.js 16.3.5, React 19.2, Tailwind 4, React Compiler, lucide-react icons
- Theme tokens (white, cream, red) in `apps/web/src/app/globals.css`
- Navigation, two forms sharing one list of destinations (`src/components/nav-items.ts`):
  - Phone (`src/components/bottom-nav.tsx`): a floating pill from Edward's reference screenshot (2026-09-18), half transparent over a blur, holding Home, Orders and Profile, with Search in its own circle. It slides away on scroll down and returns on scroll up. Content scrolls under it, so `(tabs)/layout.tsx` reserves the room.
  - Laptop (`src/components/side-nav.tsx`): a left sidebar with the wordmark and all four destinations, from 768px up.
- Laptop layout (decision D9, 2026-09-18): from 768px the shell becomes sidebar plus content, capped at 1280px. The Feed is a grid (2 columns, 3 from 1280px) with rails spanning the full row; Favourites is 2 columns of rows. The wordmark header hides, since the sidebar carries it.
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

## Waiting on Edward
1. **Feedback on the Feed and Favourites** as built
2. Exact hex codes for cream and red (current ones are estimates)
3. Proposed decisions P2, P3, P6, P7, P8 in `docs/architecture/decisions.md`
4. P5 (database): Fable is unavailable; decide before sign-in and real data (after step 6)
5. O1 (sign-in): yes or no on the WhatsApp first, SMS fallback approach

## Next (agreed build order)
1. ~~App shell, theme, bottom navigation~~ (done)
2. ~~Feed~~ (done, pending Edward's feedback)
3. ~~Favourites list~~ (done, pending Edward's feedback)
4. Business page and menu
5. Dish panel and cart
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
