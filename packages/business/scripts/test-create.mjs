import { usernameProblem, tidyUsername } from "@plazed/core";
import { close, ownedBusiness, publishedBusinesses, read, write } from "@plazed/db";
import { checkUsername, startBusiness } from "../src/index.ts";

/**
 * Creating a business, against the real local database.
 *
 * The handle is the point of most of this. It ends up in plazed.store/@name, on
 * shopfronts and in people's memory, so a duplicate or a name that collides with
 * one of our own paths is not a small bug.
 *
 *   npm run test:create --workspace @plazed/business
 */
process.stdout.on("error", () => {});
const say = (m = "") => process.stdout.write(`${m}\n`);

let passed = 0;
let failed = 0;
function check(what, got, want) {
  const ok = got === want;
  if (ok) passed += 1;
  else failed += 1;
  say(`  ${ok ? "pass" : "FAIL"}  ${what}${ok ? "" : `  (got ${JSON.stringify(got)}, wanted ${JSON.stringify(want)})`}`);
}

/** A throwaway account to own the test businesses. */
const accountId = (
  await write(
    `insert into accounts (id, phone) values ($1, $2) returning id`,
    [crypto.randomUUID(), `+2335${String(Math.floor(Math.random() * 100_000_000)).padStart(8, "0")}`],
  )
)[0].id;

const made = [];
const freshHandle = () => `testkitchen${Math.floor(Math.random() * 1_000_000)}`;

say("Reading a handle");
check("a normal one is fine", usernameProblem("kofisgrill"), null);
check("a leading @ is what people type", tidyUsername("@KofisGrill"), "kofisgrill");
check("capitals are lowered, not refused", usernameProblem("KofisGrill"), null);
check("two characters is too short", usernameProblem("ko"), "too-short");
check("a space is not allowed", usernameProblem("kofis grill"), "shape");
check("a dot is not allowed", usernameProblem("kofis.grill"), "shape");
check("a hyphen is not allowed", usernameProblem("kofis-grill"), "shape");
check("cannot start with an underscore", usernameProblem("_kofis"), "shape");
check("cannot end with an underscore", usernameProblem("kofis_"), "shape");
check("an underscore in the middle is fine", usernameProblem("kofis_grill"), null);
check("31 characters is too long", usernameProblem("a".repeat(31)), "too-long");
check("30 is fine", usernameProblem("a".repeat(30)), null);
say();

say("Names Plazed keeps for itself");
for (const word of ["orders", "search", "profile", "admin", "plazed", "support"]) {
  check(`@${word} is refused as reserved`, usernameProblem(word), "reserved");
}
// `v1` and `u` are reserved and also too short, and length is checked first.
// What matters is that they are refused; "at least 3 characters" is the more
// useful thing to tell somebody than "Plazed keeps that one".
for (const word of ["v1", "u"]) {
  check(`@${word} is refused`, usernameProblem(word) !== null, true);
}
say();

say("A handle already on Plazed");
{
  const taken = await checkUsername("auntieesis");
  check("is reported taken", taken.ok ? null : taken.reason, "username-taken");
  const capitals = await checkUsername("AuntieEsis");
  check("and case makes no difference", capitals.ok ? null : capitals.reason, "username-taken");
  const free = await checkUsername(freshHandle());
  check("an unused one is free", free.ok, true);
}
say();

say("Creating one");
{
  const username = freshHandle();
  const result = await startBusiness({
    ownerAccountId: accountId,
    name: "  Test   Kitchen  ",
    username: `@${username.toUpperCase()}`,
    category: "Chop bar",
    area: "  East Legon ",
  });
  check("created", result.ok, true);
  if (result.ok) {
    made.push(result.business.id);
    check("the name is tidied", result.business.name, "Test Kitchen");
    check("the handle is lowercased", result.business.username, username);
    check("the area is tidied", result.business.area, "East Legon");
    check("it is food", result.business.kind, "food");
    check("and it is a draft", result.business.publishedAt, null);
  }
}
say();

say("A draft stays out of the app until it is published");
{
  const live = await publishedBusinesses();
  check("not in the live list", live.length, 11);
}
say();

say("The same handle twice");
{
  const username = freshHandle();
  const first = await startBusiness({
    ownerAccountId: accountId,
    name: "First Kitchen",
    username,
    category: null,
    area: "Osu",
  });
  check("the first one gets it", first.ok, true);
  if (first.ok) made.push(first.business.id);

  const second = await startBusiness({
    ownerAccountId: accountId,
    name: "Second Kitchen",
    username: username.toUpperCase(),
    category: null,
    area: "Osu",
  });
  check("the second is refused, even in capitals", second.ok ? null : second.reason, "username-taken");
}
say();

say("Refusing the obvious mistakes");
{
  const noName = await startBusiness({
    ownerAccountId: accountId,
    name: " ",
    username: freshHandle(),
    category: null,
    area: "Osu",
  });
  check("no name", noName.ok ? null : noName.reason, "bad-name");

  const noArea = await startBusiness({
    ownerAccountId: accountId,
    name: "Somewhere Kitchen",
    username: freshHandle(),
    category: null,
    area: "",
  });
  check("no area", noArea.ok ? null : noArea.reason, "bad-area");

  const reserved = await startBusiness({
    ownerAccountId: accountId,
    name: "Orders Kitchen",
    username: "orders",
    category: null,
    area: "Osu",
  });
  check("a reserved handle", reserved.ok ? null : reserved.reason, "bad-username");
}
say();

say("Only the owner can read it back");
{
  const username = freshHandle();
  const mine = await startBusiness({
    ownerAccountId: accountId,
    name: "Mine Only",
    username,
    category: null,
    area: "Osu",
  });
  if (mine.ok) made.push(mine.business.id);

  const asOwner = await ownedBusiness(accountId, username);
  check("the owner sees it", asOwner?.name, "Mine Only");

  const asSomebodyElse = await ownedBusiness(crypto.randomUUID(), username);
  check("somebody else does not", asSomebodyElse, null);
}
say();

// Tidy up, so running this a hundred times does not fill the Feed's database
// with test kitchens.
if (made.length > 0) {
  await write(`delete from businesses where id = any($1::uuid[])`, [made]);
}
await write("delete from accounts where id = $1", [accountId]);
const left = await read("select count(*)::int as n from businesses");
say(`Cleaned up. ${left[0].n} businesses left, which should be 11.`);

await close();
say(`${passed} passed, ${failed} failed`);
process.exit(failed === 0 ? 0 : 1);
