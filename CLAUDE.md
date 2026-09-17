# Plazed

Plazed is an app (web first, native later) that replaces the website for small and medium businesses in Ghana, then West Africa. Customers find a business by username, order and pay inside the app, and the money goes to the business's own account. We are starting with **food**. Founder: Edward. Scale target: design for 100M users.

## Read before doing anything
1. `docs/STATUS.md`: what is built, what is next, what is waiting on Edward
2. `docs/architecture/decisions.md`: every architectural decision with its good and bad sides, plus pending ones
3. `docs/design/theme.md`: colors, names and UI rules
4. `tasks/lessons.md`: mistakes already made; don't repeat them
5. `docs/planning/`: the original product planning (September 2026). Historical context; where it conflicts with the files above, the files above win.

## Keep the docs current
- Update `docs/STATUS.md` at the end of every work session.
- Any decision that affects scale, data, money, security, links or the API goes in `docs/architecture/decisions.md` with good and bad sides, before or while it is built. Tell Edward about it in chat too; he reviews big ones separately.
- Edward opens a new chat after each major build, so the docs must be enough to continue without the old chat.

## Product rules
- **Everything looks real.** Never show "demo", "test", "sample", "free", "beta" or placeholder text in the UI. Starting data uses invented but realistic Ghanaian business names (never real businesses' names).
- **Edward defines layouts.** Don't invent a screen's layout from other apps; ask. See `tasks/lessons.md`.
- Names in the UI: **Feed** (not "For You"), **Favourites** (not "Following"; British spelling).
- Theme: white main surface; cream `#F2ECE6` and red `#D13A1F` are the only brand colors. Details in `docs/design/theme.md`.

## Repo layout
- `apps/web`: Next.js 16 app (App Router, Tailwind 4, React Compiler). Read `apps/web/AGENTS.md`: Next.js 16 differs from older versions; check `node_modules/next/dist/docs/` before writing Next.js code.
- `packages/`: shared, framework-free code (none yet)
- `docs/`: status, decisions, design, planning
- `tasks/lessons.md`: lessons from corrections

## Commands (run from the repo root, PowerShell)
- `npm install`
- `npm run dev`: web app on http://localhost:3000
- `npm run lint`, `npm run typecheck`, `npm run build`

## Writing
Never use em dashes or en dashes anywhere (UI, docs, comments, commits). Use periods, commas, colons or parentheses.
