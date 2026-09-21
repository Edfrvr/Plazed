# Lessons

## Following tab is a list of accounts, not a posts feed
- **What went wrong:** I planned the Following tab as a feed of posts from followed businesses.
- **Why:** I assumed it worked like Instagram or TikTok without asking.
- **Rule:** When a screen's name could mean more than one thing, ask what it shows before planning it. Edward defines the layouts; don't fill them in with patterns from other apps.

## The bottom navigation shape was never asked about either
- **What went wrong:** I built the bottom navigation as a full-width bar stuck to the screen edge. Edward wanted a floating pill with Search in its own circle, and had to send a reference screenshot to correct it.
- **Why:** a full-width bar is the default in most apps, so I treated it as a given rather than a layout choice. The same mistake as the Following tab, one screen lower.
- **Rule:** the layout rule covers chrome too, not just screens. Navigation, headers, tab bars and buttons are layouts Edward defines. Before building any of them, ask or show him a sketch first.

## Delivery choices were pushed onto the customer
- **What went wrong:** I proposed that the business delivers or the customer picks up, with the business setting fees. Edward wants the customer to make no delivery choices at all: see the fee, place the order, done, like KFC.
- **Why:** I designed around what was easiest to build without a courier partner, not around the customer's experience.
- **Rule:** start every flow from what the customer sees and does, keeping it as few steps and choices as possible. Operational difficulty belongs behind the scenes and in decisions.md, not on the customer's screen.

## A decision was presented without saying what would break it later
- **What went wrong:** I recommended a database provider on price and features alone. Edward asked for something else: for every decision, say what might come up in future that would force us to twist it, how hard that twist would be, and what we do today to keep it cheap.
- **Why:** I was judging each decision on whether it was right now, not on what it costs to change when the app has real data and real users in it. Edward is making these calls so that later calls stay easy, which is a different question from "which is better".
- **Rule:** every decision in `docs/architecture/decisions.md` carries four lines when changing it later would cost weeks or a rewrite: **Door** (one way or two way), **Trigger** (the future event that forces a revisit, as "when X happens"), **Cost then** (hours, days, weeks, rewrite), **Guard now** (the one cheap thing we do today). If the workaround would take days, write nothing: Edward said not to clutter the flow of work with things we can handle later.

## A shipped regular expression matched nothing, because the way I wrote the file ate a backslash
- **What went wrong:** `isCode` in `packages/core/src/code.ts` was written as a regular expression built from a template literal with a doubled backslash before the `d`. The tool I used to write the file collapsed the pair into a single backslash, and inside a JavaScript template literal a single backslash before `d` simply disappears, so the pattern became `^d{6}$` and every correct code was refused as invalid. The same collapse then broke the test script twice more.
- **Why:** I assumed what I typed was what landed on disk. Heredocs collapse doubled backslashes, so anything needing a literal backslash in the file came out wrong, silently. A type check cannot catch it, and it only showed up as a nonsense refusal at the end of a working flow.
- **Rule:** never write a file containing a backslash through a shell heredoc. Use the Write or Edit tool for those, and prefer a plain regular expression literal (`/^[0-9]+$/`) over one built from a string, since a literal has no second layer of escaping to get wrong. After writing any file with an escape in it, read the line back before moving on.
