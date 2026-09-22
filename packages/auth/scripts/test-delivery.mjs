import { deliveryOutcome } from "@plazed/core";
import { close, read } from "@plazed/db";
import { handleDeliveryReport, requestCode, verifyCode } from "../src/index.ts";

/**
 * The delivery report, end to end against the real local database.
 *
 * This is the part that was missing when a code took 30 minutes to arrive and
 * nothing in the app noticed. What matters here is not that a status is stored,
 * but that the right status kills a code and the wrong one does not: acting on a
 * status we do not recognise would break sign-in for everybody at once, and
 * Arkesel say plainly that their list of statuses is incomplete.
 *
 *   npm run test:delivery --workspace @plazed/auth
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

function freshNumber() {
  return `+2335${String(Math.floor(Math.random() * 100_000_000)).padStart(8, "0")}`;
}

/** A sender that reports success and hands back an id, like Arkesel does. */
function senderWithId(id) {
  return async () => ({ ok: true, id });
}

async function messageIdFor(phone) {
  const rows = await read(
    `select provider, provider_message_id, delivery_status,
            (expires_at > now()) as live
     from verification_codes where phone = $1 order by created_at desc limit 1`,
    [phone],
  );
  return rows[0] ?? null;
}

say("Reading a status, without guessing at ones we were never told about");
check("DELIVERED", deliveryOutcome("DELIVERED"), "delivered");
check("delivered, lowercase", deliveryOutcome("delivered"), "delivered");
check("EXPIRED", deliveryOutcome("EXPIRED"), "failed");
check("NOT_DELIVERED", deliveryOutcome("NOT_DELIVERED"), "failed");
check("PROHIBITED", deliveryOutcome("PROHIBITED"), "failed");
check("SUBMITTED", deliveryOutcome("SUBMITTED"), "pending");
check("QUEUED", deliveryOutcome("QUEUED"), "pending");
check("PENDING APPROVAL, the one that actually happened", deliveryOutcome("PENDING APPROVAL"), "pending");
check("a space and an underscore are the same status", deliveryOutcome("not delivered"), "failed");
check("something we have never seen is unknown, not failed", deliveryOutcome("WEIRD_NEW_THING"), "unknown");
check("empty is unknown", deliveryOutcome(""), "unknown");
say();

say("The message id is kept against the code");
{
  const phone = freshNumber();
  const result = await requestCode({
    phone,
    ip: "127.0.0.1",
    channel: "sms",
    send: senderWithId("msg-keep-1"),
  });
  check("the code was sent", result.ok, true);
  const row = await messageIdFor(phone);
  check("the id is stored", row?.provider_message_id, "msg-keep-1");
  check("so is which provider carried it", row?.provider, "terminal");
}
say();

say("A message that was delivered");
{
  const phone = freshNumber();
  await requestCode({ phone, ip: "127.0.0.1", channel: "sms", send: senderWithId("msg-ok-1") });
  const report = await handleDeliveryReport({ messageId: "msg-ok-1", status: "DELIVERED" });
  check("accepted", report.ok, true);
  check("matched a code", report.ok ? report.matched : null, true);
  const row = await messageIdFor(phone);
  check("the status is written down", row?.delivery_status, "DELIVERED");
  check("the code is still usable", row?.live, true);
}
say();

say("A message the network says will not arrive");
{
  const phone = freshNumber();
  await requestCode({ phone, ip: "127.0.0.1", channel: "sms", send: senderWithId("msg-bad-1") });
  const report = await handleDeliveryReport({ messageId: "msg-bad-1", status: "NOT_DELIVERED" });
  check("accepted", report.ok, true);
  const row = await messageIdFor(phone);
  check("the status is written down", row?.delivery_status, "NOT_DELIVERED");
  check("the code is dead", row?.live, false);

  // The real point: a code nobody could receive must not still open an account.
  const tried = await verifyCode({ phone, code: "000000" });
  check("and verifying against it is refused", tried.ok ? null : tried.reason, "expired");
}
say();

say("A status nobody told us about");
{
  const phone = freshNumber();
  await requestCode({ phone, ip: "127.0.0.1", channel: "sms", send: senderWithId("msg-odd-1") });
  const report = await handleDeliveryReport({ messageId: "msg-odd-1", status: "SOMETHING_NEW" });
  check("accepted", report.ok, true);
  check("called unknown", report.ok ? report.outcome : null, "unknown");
  const row = await messageIdFor(phone);
  check("recorded as it arrived", row?.delivery_status, "SOMETHING_NEW");
  check("and the code is left alone", row?.live, true);
}
say();

say("A report we cannot match, which is what a stranger posting a made up id looks like");
{
  const report = await handleDeliveryReport({ messageId: "not-ours-at-all", status: "DELIVERED" });
  check("not treated as an error", report.ok, true);
  check("and nothing matched", report.ok ? report.matched : null, false);
}
say();

say("A report with nothing in it");
{
  const empty = await handleDeliveryReport({ messageId: "", status: "DELIVERED" });
  check("refused", empty.ok ? null : empty.reason, "bad-report");
  const noStatus = await handleDeliveryReport({ messageId: "x", status: "" });
  check("refused without a status too", noStatus.ok ? null : noStatus.reason, "bad-report");
}
say();

await close();
say(`${passed} passed, ${failed} failed`);
process.exit(failed === 0 ? 0 : 1);
