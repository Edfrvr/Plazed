import { RESEND_WAIT_MS } from "@plazed/core";
import { close, lastCodeAt } from "@plazed/db";
import { requestCode } from "../src/index.ts";

/**
 * Runs requestCode against the local database with a stand-in sender, to prove
 * the one thing that cannot be checked without a database: what happens to the
 * stored code when the message fails.
 *
 * The resend wait is counted from the stored row, so getting this wrong is not a
 * small bug. Keep the row after a refused message and the customer is locked out
 * of trying again for a minute over a message that never existed. Delete it after
 * a message that did go out, and the code in their hand stops working.
 *
 *   npm run test:request-code --workspace @plazed/auth
 */
process.stdout.on("error", () => {});

const say = (message = "") => process.stdout.write(`${message}\n`);

let passed = 0;
let failed = 0;

function check(what, got, want) {
  const ok = got === want;
  if (ok) passed += 1;
  else failed += 1;
  say(`  ${ok ? "pass" : "FAIL"}  ${what}${ok ? "" : `  (got ${got}, wanted ${want})`}`);
}

/** A different number each run, so the hourly limits are not in the way. */
function freshNumber() {
  const tail = String(Math.floor(Math.random() * 100_000_000)).padStart(8, "0");
  return `+2335${tail}`;
}

const works = (seen) => async (to, message) => {
  seen.push({ to, message });
  return { ok: true, id: "test" };
};
const refuses = async () => ({ ok: false, reason: "invalid recipient", delivered: "no" });
const unsure = async () => ({ ok: false, reason: "timeout", delivered: "unknown" });

say("A message that goes out");
{
  const phone = freshNumber();
  const seen = [];
  const result = await requestCode({ phone, ip: "127.0.0.1", channel: "sms", send: works(seen) });
  check("ok", result.ok, true);
  check("one message sent", seen.length, 1);
  check("sent to that number", seen[0]?.to, phone);
  check("carries a six digit code", /\b[0-9]{6}\b/.test(seen[0]?.message ?? ""), true);
  check("the code is kept, so it can be checked", (await lastCodeAt(phone)) !== null, true);
  check("resend wait is set", result.ok ? result.resendAfterMs : 0, RESEND_WAIT_MS);
}
say();

say("A message the network refused: nothing was sent");
{
  const phone = freshNumber();
  const first = await requestCode({ phone, ip: "127.0.0.1", channel: "sms", send: refuses });
  check("not ok", first.ok, false);
  check("says sending failed", first.ok ? null : first.reason, "send-failed");
  check("tells the screen it is worth retrying", first.ok ? null : first.retryable, true);
  check("the code is gone", await lastCodeAt(phone), null);

  // The real point: with the row gone, the resend wait cannot be in the way.
  const second = await requestCode({ phone, ip: "127.0.0.1", channel: "sms", send: works([]) });
  check("asking again straight away is allowed", second.ok, true);
}
say();

say("A message that may have gone out: we cannot tell");
{
  const phone = freshNumber();
  const first = await requestCode({ phone, ip: "127.0.0.1", channel: "sms", send: unsure });
  check("not ok", first.ok, false);
  check("says sending failed", first.ok ? null : first.reason, "send-failed");
  check("does not invite an immediate retry", first.ok ? null : first.retryable, false);
  check("the code is kept, in case the message arrives", (await lastCodeAt(phone)) !== null, true);

  // And the wait now applies, which is correct: a second code would replace one
  // the customer may be about to read.
  const second = await requestCode({ phone, ip: "127.0.0.1", channel: "sms", send: works([]) });
  check("asking again is held by the resend wait", second.ok ? null : second.reason, "wait");
}
say();

say("A number that is not a number");
{
  const result = await requestCode({ phone: "0244", ip: "127.0.0.1", channel: "sms", send: refuses });
  check("refused before anything is stored or sent", result.ok ? null : result.reason, "bad-number");
}
say();

await close();
say(`${passed} passed, ${failed} failed`);
process.exit(failed === 0 ? 0 : 1);
