# Theme and UI rules

Source: a reference image Edward shared (September 2026). Hex values were estimated from a screenshot; replace them if Edward gives exact codes. Tokens live in `apps/web/src/app/globals.css`.

## Colors
| Token | Hex | Use |
|---|---|---|
| `surface` | `#FFFFFF` | Background of every screen. The app is mainly white. |
| `cream` | `#F2ECE6` | Brand color 1. Cards, search bar, list rows, soft backgrounds. |
| `brand` | `#D13A1F` | Brand color 2. Main buttons, selected tab underline, selected nav icon, prices, liked heart, the Plazed wordmark. |
| `ink` | `#111111` | Main text (neutral, not a brand color). |
| `muted` | `#6B6B6B` | Secondary text like "2h ago" (neutral). |
| `line` | `#E8E2DC` | Hairline borders (neutral). |

Rule: no other colors. White, cream and red are the whole palette; ink, muted and line are neutrals for text and borders only.

Light theme only for now (see decision D6).

## Names
- Home has two tabs: **Feed** and **Favourites**.
- The button to follow a business: **Add to Favourites**, then **In Favourites**.
- Bottom navigation: **Home**, **Search**, **Orders**, **Profile**.

## UI rules
- Phone first. Content column is at most 448px wide (`max-w-md`) and centered on larger screens.
- Touch targets at least 44px.
- Respect phone safe areas (notch and home bar) with `env(safe-area-inset-*)`.
- Font: Geist (Next.js default) until Edward picks one.
- Nothing in the UI may read as demo, test or placeholder.
