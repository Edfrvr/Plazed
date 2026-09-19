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
- Sizes, chosen by Edward 2026-09-19 because the first size (26px tall) hid the cart handle and wheels on a phone: phone header `text-3xl` (39px tall), laptop sidebar `text-2xl` (31px, the most the 192px sidebar fits).
- The phone home header (logo and Feed/Favourites tabs) is cream, not white, so the logo sits on a branded strip. On laptop the header stays white, since the logo moves to the sidebar. Edward is bringing an icon to sit with the wordmark.

Light theme only for now (see decision D6).

## Names
- Home has two tabs: **Feed** and **Favourites**.
- The button to follow a business: **Add to Favourites**, then **In Favourites**.
- Bottom navigation: **Home**, **Orders**, **Profile** in the pill, **Search** in the circle beside it.

## UI rules
- Phone first. Content column is at most 448px wide (`max-w-md`) and centered on larger screens.
- Two layouts, splitting at 768px (decision D9). Below: one column capped at 448px with the floating pill. Above: a left sidebar and a grid, whole shell capped at 1280px.
- The phone navigation floats: a 72px pill with a hairline border holding Home, Orders and Profile, and Search in its own 72px circle to its right. It sits 12px above the safe area and content scrolls under it. Icons keep their labels. Chosen by Edward, 2026-09-18, from a reference screenshot; cream and the hairline replace the reference's dark see-through fill because our screens are white.
- The pill is half transparent (`bg-cream/50`) over a blur. The blur is not decoration: at 50% with no blur, business names and prices behind the pill show through and make the labels unreadable.
- The pill slides away when the customer scrolls down and comes back when they scroll up, the way most phone apps behave. It never hides in the top 80px of a page, and it ignores movements under 8px so a shaky thumb cannot make it flicker.
- The laptop sidebar holds the wordmark and all four destinations as rows. The active row gets a cream pill behind it and turns red.
- Touch targets at least 44px.
- Respect phone safe areas (notch and home bar) with `env(safe-area-inset-*)`.
- Font: Geist (Next.js default) until Edward picks one.
- Nothing in the UI may read as demo, test or placeholder.
