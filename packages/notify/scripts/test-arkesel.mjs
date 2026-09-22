import { createServer } from "node:http";
import { arkeselSender } from "../src/arkesel.ts";
import { masked } from "../src/sms.ts";
import { signInCodeMessage } from "../src/sign-in-code.ts";

/**
 * Drives the Arkesel sender against a fake Arkesel, because the real one costs
 * money per message and cannot be made to fail on demand.
 *
 * What is being checked is the part that matters when something goes wrong: for
 * each kind of failure, does the sender correctly say whether the message
 * definitely did not go out. Get that backwards and either the customer is
 * locked out for a minute by a message that never existed, or a code they are
 * holding stops working.
 *
 *   node packages/notify/scripts/test-arkesel.mjs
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

/** A fake Arkesel that answers however the current test needs. */
let answer = () => ({ status: 200, body: '{"status":"success"}' });
let lastRequest = null;

const server = createServer((request, response) => {
  let raw = "";
  request.on("data", (chunk) => {
    raw += chunk;
  });
  request.on("end", async () => {
    lastRequest = { headers: request.headers, body: raw, method: request.method, url: request.url };
    const reply = await answer();
    if (reply.hang) return; // never responds, to force a timeout
    response.writeHead(reply.status, { "content-type": "application/json" });
    response.end(reply.body);
  });
});

await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const endpoint = `http://127.0.0.1:${server.address().port}/api/v2/sms/send`;
const send = arkeselSender({ apiKey: "test-key", senderId: "Plazed", endpoint });
const to = "+233241234567";

say("The message itself");
const message = signInCodeMessage("483920");
say(`  "${message}"`);
check("starts with the code, for automatic filling", message.startsWith("483920"), true);
check("names Plazed", message.includes("Plazed"), true);
check("one SMS segment, so it is charged once", message.length <= 160, true);
check("says how long it lasts", message.includes("10 minutes"), true);
say();

say("Numbers in logs are masked");
check(`${to} becomes ${masked(to)}`, masked(to), "+2332***67");
check("a short string gives nothing away", masked("+2332"), "***");
say();

say("A send that works");
answer = () => ({ status: 200, body: '{"status":"success","data":[{"id":"abc","recipient":"x"}]}' });
let result = await send(to, message);
check("ok", result.ok, true);
check("keeps the message id", result.ok ? result.id : null, "abc");
check("sends the api key in the header", lastRequest.headers["api-key"], "test-key");
check("posts", lastRequest.method, "POST");
const sent = JSON.parse(lastRequest.body);
check("sender is the registered name", sent.sender, "Plazed");
check("one recipient, as an array", Array.isArray(sent.recipients) && sent.recipients[0], to);
check("the message is the body", sent.message, message);
say();

say("Asking Arkesel to report back");
answer = () => ({ status: 200, body: '{"status":"success","data":[{"id":"cb"}]}' });
const withCallback = arkeselSender({
  apiKey: "test-key",
  senderId: "Plazed",
  endpoint,
  callbackUrl: "https://plazed.store/v1/sms/delivery/secret",
});
await withCallback(to, message);
check(
  "the callback url goes with the message",
  JSON.parse(lastRequest.body).callback_url,
  "https://plazed.store/v1/sms/delivery/secret",
);
await send(to, message);
check(
  "and is left out entirely when there is nowhere to report to",
  "callback_url" in JSON.parse(lastRequest.body),
  false,
);
say();

say("Their other documented success shape, where data is an object");
answer = () => ({ status: 200, body: '{"status":"success","data":{"id":"xyz"}}' });
result = await send(to, message);
check("still ok, because only status is trusted", result.ok, true);
check("still finds the id", result.ok ? result.id : null, "xyz");
say();

say("A success shape we were never promised");
answer = () => ({ status: 200, body: '{"status":"success","data":"who knows"}' });
result = await send(to, message);
check("ok, and the odd data is ignored rather than crashing", result.ok, true);
check("no id, which is not a failure", result.ok ? result.id : "x", null);
say();

say("A rejected number: nothing sent, nothing charged");
answer = () => ({ status: 400, body: '{"status":"error","message":"invalid recipient"}' });
result = await send(to, message);
check("not ok", result.ok, false);
check("certain nothing went out, so the code can be thrown away", result.ok ? null : result.delivered, "no");
say();

say("A 200 that does not say success");
answer = () => ({ status: 200, body: '{"status":"error","message":"insufficient balance"}' });
result = await send(to, message);
check("not ok, even though the request itself worked", result.ok, false);
check("nothing sent", result.ok ? null : result.delivered, "no");
say();

say("Their server breaks");
answer = () => ({ status: 503, body: "<html>bad gateway</html>" });
result = await send(to, message);
check("not ok", result.ok, false);
check("cannot tell, so the code stays valid", result.ok ? null : result.delivered, "unknown");
say();

say("A 200 that is not JSON at all");
answer = () => ({ status: 200, body: "<html>login page</html>" });
result = await send(to, message);
check("not ok", result.ok, false);
check("cannot tell", result.ok ? null : result.delivered, "unknown");
say();

say("No reply at all, which is the one that used to be guessed wrong");
answer = () => ({ hang: true });
result = await send(to, message);
check("not ok", result.ok, false);
check("cannot tell, so the code is kept", result.ok ? null : result.delivered, "unknown");
say();

say("A sender ID Ghana's networks would refuse");
let threw = false;
try {
  arkeselSender({ apiKey: "k", senderId: "TwelveChars!" });
} catch {
  threw = true;
}
check("refused when it is built, not on the first customer", threw, true);
say();

server.close();
say(`${passed} passed, ${failed} failed`);
process.exit(failed === 0 ? 0 : 1);
