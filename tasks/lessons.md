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

## The app imported three packages it never declared, and only the deploy noticed
- **What went wrong:** `apps/web` imported `@plazed/auth`, `@plazed/core` and `@plazed/db` without listing any of them in its `package.json`. Lint, type check, the build and a clean install from the lockfile all passed on this machine. Vercel's build failed with "module not found" on every one of them.
- **Why:** npm workspaces puts every workspace package in the shared folder at the repo root, and Node finds them by walking up from `apps/web`. So the app resolved them by accident of layout rather than because it had asked for them. A different install layout, which is what the deploy has, does not hand them over.
- **Rule:** a package may only import what its own `package.json` declares, including workspace packages, and they are added at the moment the first import is written rather than afterwards. To check before pushing: compare what a package imports against what it declares. Passing locally proves nothing here, because the mistake is invisible until the layout changes.

## A connection string can quietly overrule the security settings passed next to it
- **What went wrong:** the app handed `pg` a certificate authority and `rejectUnauthorized: true`, and separately a `DATABASE_URL`. `pg` merges the parsed connection string **over** the options given to it (`Object.assign({}, config, parse(config.connectionString))`), so a single `?sslmode=require` in the environment variable replaces the whole `ssl` object, certificate authority included. Vercel's own dashboard hands out URLs with that parameter on them. The same class of mistake was in the backup: `pg_dump` was given the raw URL, and libpq defaults `sslmode` to `prefer`, which takes any certificate it is handed without checking it. The whole database went over the internet nightly, encrypted, unverified.
- **Why:** I set the security options in code and assumed the code was the thing that decided. It was not: it was one of two inputs, and the less important one. I also assumed the defaults were safe, when libpq's default is to encrypt without verifying, which looks identical to a working connection from the outside.
- **Rule:** when a library takes both a connection string and an options object, find out which wins before trusting either, and then remove the choice. TLS settings are stripped out of the connection string so only our code can set them, and `pg_dump` gets `verify-full` with our root certificate through the environment rather than the URL, because a query string would encode the space in the path as `+` and libpq only percent-decodes. Never assume a default is the safe one; check what it actually does.

## Proving a security check works means proving it fails when it should
- **What went wrong:** I nearly accepted "it connects" as proof that the certificate was being verified. It is not proof of anything: a connection that accepts any certificate also connects. Then the negative test I wrote reported success where it should have failed, and I briefly believed it, because I had read the exit code of `tail` at the end of a pipe rather than of the command I was testing.
- **Why:** positive tests are the easy ones to write and the ones that feel like progress. And in a shell pipeline the exit status belongs to the last command, so `thing-under-test | tail -3` reports whether `tail` was happy. A failing command looks like a passing one.
- **Rule:** every security check gets a negative case that must fail, run with a deliberately wrong input (here, a throwaway certificate authority generated on the spot), and the result is read from the exit code of the command itself, never through a pipe. `npm run check:ssl --workspace @plazed/db` now does exactly this and refuses to pass if a connection is accepted without our certificate.

## A failed message must not be counted as a message that was sent
- **What went wrong (nearly):** the first version of sending the sign-in code stored the code, sent it, and returned an error if the send failed. The stored row is also what the 60 second resend wait and the hourly limits are counted from, so a network that refused to carry the message would have locked the customer out of trying again for a minute, over a message that never existed and cost nothing. Five refusals would have locked them out for an hour.
- **Why:** I was thinking about the happy path and about abuse, and not about the case where our own provider says no. The rate limits were designed to count requests, when what they should count is messages that actually went out.
- **Rule:** a side effect that costs money or grants access reports back whether it definitely did not happen, not just whether it worked. `SmsSender` answers `delivered: "no"` or `"unknown"`, and only a certain "no" throws the stored code away so the customer can retry at once. A timeout keeps the code, because the message may be arriving and the code in their hand has to keep working. Guessing either way breaks one of the two customers.
