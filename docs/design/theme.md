# Theme and UI rules

Source: a reference image Edward shared (September 2026). Hex values were estimated from a screenshot; replace them if Edward gives exact codes. Tokens live in `apps/web/src/app/globals.css`.

## Colors
| Token | Hex | Use |
|---|---|---|
| `surface` | `#FFFFFF` | Background of every screen. The app is mainly white. |
| `cream` | `#F2ECE6` | Brand color 1. Cards, search bar, list rows, soft backgrounds, the phone home header. |
| `brand` | `#D13A1F` | Brand color 2. Main buttons, selected tab underline, selected nav icon, prices, liked heart. |
| `accent` | `#0F5D45` | The green in the wordmark only: the square after the D and the cart's two wheels. Exact, taken from Edward's SVG (2026-09-18). |
| `ink` | `#111111` | Main text (neutral, not a brand color). |
| `muted` | `#6B6B6B` | Secondary text like "2h ago" (neutral). |
| `line` | `#E8E2DC` | Hairline borders (neutral). |

Rule: no other colors. White, cream and red are the palette for the interface; the green `accent` exists only inside the wordmark and is not used anywhere else. Ink, muted and line are neutrals for text and borders only.

## Wordmark
From Edward's artwork, 2026-09-18. `PLAZED` in capitals, a high contrast didone serif, widely spaced, in **black** (not red), with a small green square after the D. The final version, which Edward settled on the same day, redraws the **Z as a shopping cart**: a diagonal handle stroke above it, a hooked bottom lip, and two green dots beneath as wheels.
- One component draws it everywhere: `src/components/wordmark.tsx`. Changing the logo is one edit.
- Exact colours from Edward's artwork: letters `#101214`, green `#0F5D45`.
- **Current state (2026-09-18):** done. The paths were taken exactly from Edward's vector PDF (`plazed-logo-cart.pdf`), cart Z included, and are drawn inline by the component, so the logo costs no font and no extra request. The same drawing is kept as a file at `apps/web/public/brand/wordmark.svg` for use outside the app. The Bodoni Moda stand in and its font download are gone.
- The component takes a text size class and the logo is 1.3 times that size tall.
- Sizes, chosen by Edward 2026-09-19 because the first size (26px tall) hid the cart handle and wheels on a phone: phone header `text-3xl` (39px tall) in a 52px row, cut from 64px on 2026-09-19 because it pushed the Feed tabs down, laptop top bar `text-2xl` (31px).
- The phone home header (logo and Feed/Favourites tabs) is cream, not white, so the logo sits on a branded strip. On laptop that header is hidden: the logo is in the top bar and the tabs are sidebar rows.

## App icon
Edward's artwork, 2026-09-19 (`plazed-bag-chat.pdf`): a cream shopping bag shaped like a chat bubble, a rising zigzag arrow on its face, and yellow speed lines behind it. Edward drew it on purple and chose **Plazed red `#D13A1F`** for the background instead; the arrow takes the same red and the shadow under the bag is a darker red `#8E2413`.
- The yellow (`#FFD27A` to `#FFB627`) and the bag's cream and tan gradients exist only inside the icon, like the green in the wordmark. They are not interface colours.
- Rebuilt by hand as SVG from the PDF's exact coordinates and gradients (MuPDF's automatic conversion turned the gradients into images).
- Where it shows: browser tab (`src/app/icon.svg`, plus `src/app/favicon.ico` at 16, 32 and 48px for older browsers), iPhone home screen (`src/app/apple-icon.png`, 180px, square because iOS rounds the corners itself), Android home screen (`src/app/manifest.ts` pointing at `public/brand/icon-192.png` and `icon-512.png`). `public/brand/icon-square.svg` is the square master for app stores later.
- It sits before the wordmark wherever the logo shows (Edward, 2026-09-19), at 1.25 times the text size, drawn from `public/brand/icon.svg` (a copy of `src/app/icon.svg`).
- Opening screen (Edward, 2026-09-19): the installed app opens on Plazed red with the icon artwork in the middle, never a blank white screen. Android builds it from `background_color` in `src/app/manifest.ts` and the 512px icon. iPhone needs one image per screen size: `public/brand/splash/`, drawn by `apps/web/scripts/make-splash.mjs` from `icon-square.svg` (artwork at 40% of the screen width) for the iPhones listed in `src/lib/splash-screens.ts`. A new iPhone size means a new row there and a rerun of the script.
- Animated opening (Edward, 2026-09-19), `src/components/launch-screen.tsx`: after the phone's own opening screen, the app shows the icon on red in the same place, the name slides up beneath it in white (green wheels and square kept), and the app fades in once loaded (at least 1.2 seconds, at most 4). Only in the installed app, never for a link opened in a browser. iPhone also needs the `apple-mobile-web-app-capable` tag for its startup images; Next.js only writes the newer `mobile-web-app-capable`, so `layout.tsx` adds it.

Light theme only for now (see decision D6).

## Names
- Home has two tabs: **Feed** and **Favourites**.
- The button to follow a business: **Add to Favourites**, then **In Favourites**.
- Bottom navigation: **Home**, **Orders**, **Profile** in the pill, **Search** in the circle beside it.

## UI rules
- Phone first. Content column is at most 448px wide (`max-w-md`) and centered on larger screens.
- Two layouts, splitting at 768px (decision D9). Below: one column capped at 448px with the floating pill. Above: a top bar, a left sidebar and a grid, whole shell capped at 1280px.
- The phone navigation floats: a 72px pill holding Home, Orders and Profile, and Search in its own 72px circle to its right. It sits 12px above the safe area and content scrolls under it. Icons keep their labels. Chosen by Edward, 2026-09-18, from a reference screenshot.
- The pill and circle are solid white, lifted off the page by a soft shadow and no border. Edward chose this on 2026-09-19 from a second reference, replacing half transparent cream over a blur, which looked heavy. Solid white also means nothing behind the pill can muddy the labels.
- The pill slides away when the customer scrolls down and comes back when they scroll up, the way most phone apps behave. It never hides in the top 80px of a page, and it ignores movements under 8px so a shaky thumb cannot make it flicker.
- Laptop chrome (Edward, 2026-09-19, from a Shopify admin screenshot): a white top bar 64px tall with a hairline under it. Logo on the left, a cream search field in the middle (typing and pressing Enter opens `/search?q=`), and Orders and Profile as 44px icon buttons on the right.
- The laptop sidebar sits under the top bar and holds Home's two tabs as rows: **Feed** and **Favourites**. The active row gets a cream pill behind it and turns red. The phone's Feed/Favourites tab header is hidden on laptop.
- Touch targets at least 44px.
- Respect phone safe areas (notch and home bar) with `env(safe-area-inset-*)`.
- Font: Geist (Next.js default) until Edward picks one.
- Nothing in the UI may read as demo, test or placeholder.

## Touch and motion (Edward, 2026-09-21)
- **Every tappable thing dims to 80% while it is held** (`globals.css`), so a tap is visibly felt.
- **A short buzz under the finger** where the phone allows it (`src/components/tap-feedback.tsx`). Android can do this from the web; iPhone cannot, and only the App Store app (D1) will buzz there. The one iPhone trick that existed (an invisible switch control) was closed by Apple in iOS 26.5, so it is not used.
- **Three bouncing dots inside a button while it is working** (`src/components/dots.tsx`), never a spinner.
- **Screens introduce themselves in order**: on the first sign-in screen the line rises first, then the artwork, then the two buttons (`.rise` in `globals.css`).
- **Black is allowed for a second button on red** (I have an account), from Edward's reference. Everywhere else the colours stay white, cream and red.
- **Sheets** slide up in 300ms on an ease out curve, with the backdrop fading with them. They sit against the bottom of the screen and pad their contents past the keyboard rather than moving themselves. **A screen itself never resizes when the keyboard opens**: the keyboard simply covers its lower part, so nothing below moves. Resizing the screen made the button under the field jump as the keyboard came and went (Edward, 2026-09-21).
