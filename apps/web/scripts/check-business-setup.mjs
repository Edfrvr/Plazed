import { spawn } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

/**
 * Fills in the create-a-business form in a real Chrome at phone size.
 *
 * The handle field is the part worth clicking: it asks the server a moment after
 * typing stops, and shows a tick or a cross. None of that is visible to a
 * screenshot or to a request made with curl, and Create must stay disabled until
 * the handle is actually free.
 *
 *   npm run build && npm run start --workspace @plazed/web
 *   npm run check:business --workspace @plazed/web
 *
 * Against a production build, not `next dev`: under headless Chrome the dev HMR
 * socket can fail and then nothing hydrates, so every check fails for a reason
 * that has nothing to do with the app.
 */
const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const PORT = 9335;
const BASE = process.env.CHECK_BASE ?? "http://127.0.0.1:3000";
const PHONE = process.env.AUTH_TEST_PHONE;
const CODE = process.env.AUTH_TEST_CODE;

process.stdout.on("error", () => {});
const say = (m = "") => process.stdout.write(`${m}\n`);

if (!PHONE || !CODE) {
  say("Skipped: needs AUTH_TEST_PHONE and AUTH_TEST_CODE to sign in without an SMS.");
  process.exit(0);
}

let failed = 0;
function check(what, got, want) {
  const ok = got === want;
  if (!ok) failed += 1;
  say(`  ${ok ? "pass" : "FAIL"}  ${what}${ok ? "" : `  (got ${JSON.stringify(got)}, wanted ${JSON.stringify(want)})`}`);
}

const dir = mkdtempSync(join(tmpdir(), "plazed-biz-"));
const chrome = spawn(
  CHROME,
  [
    "--headless=new",
    `--remote-debugging-port=${PORT}`,
    `--user-data-dir=${dir}`,
    "--window-size=390,844",
    "--no-first-run",
    "about:blank",
  ],
  { stdio: "ignore" },
);

for (let i = 0; i < 60; i += 1) {
  try {
    if ((await fetch(`http://127.0.0.1:${PORT}/json/version`)).ok) break;
  } catch {}
  await new Promise((r) => setTimeout(r, 250));
}

const list = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
const socket = new WebSocket(list.find((t) => t.type === "page").webSocketDebuggerUrl);
await new Promise((r) => socket.addEventListener("open", r, { once: true }));

let nextId = 0;
const pending = new Map();
socket.addEventListener("message", (event) => {
  const msg = JSON.parse(event.data);
  if (msg.id && pending.has(msg.id)) {
    pending.get(msg.id)(msg);
    pending.delete(msg.id);
  }
});
function send(method, params = {}) {
  const id = (nextId += 1);
  return new Promise((resolve) => {
    pending.set(id, resolve);
    socket.send(JSON.stringify({ id, method, params }));
  });
}
async function run(expression) {
  const r = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
  if (r.result?.exceptionDetails) {
    throw new Error(r.result.exceptionDetails.exception?.description ?? "page threw");
  }
  return r.result?.result?.value;
}
async function goto(url) {
  await send("Page.navigate", { url });
  for (let i = 0; i < 80; i += 1) {
    await new Promise((r) => setTimeout(r, 150));
    if ((await run("document.readyState").catch(() => null)) === "complete") return;
  }
}
/** Waits for a condition, because hydration and a debounce both take a moment. */
async function until(condition, tries = 40) {
  for (let i = 0; i < tries; i += 1) {
    if (await run(condition).catch(() => false)) return true;
    await new Promise((r) => setTimeout(r, 250));
  }
  return false;
}
/**
 * Types into a React-controlled input the way React will notice.
 *
 * Setting `.value` directly is ignored, because React tracks the value itself
 * and sees no change. Going through the prototype's setter and then firing a
 * bubbling `input` event is what a real keystroke looks like from React's side.
 *
 * By index: 0 name, 1 handle, 2 category, 3 area.
 */
async function type(index, value) {
  await run(`(() => {
    const el = document.querySelectorAll("input")[${index}];
    if (!el) throw new Error("no input at index ${index}");
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
    setter.call(el, ${JSON.stringify(value)});
    el.dispatchEvent(new Event("input", { bubbles: true }));
    return true;
  })()`);
}

await send("Page.enable");
await send("Runtime.enable");

const handle = `browsercheck${Math.floor(Math.random() * 1_000_000)}`;

say("Signing in");
await goto(`${BASE}/signin`);

/**
 * Asking for a code can be refused by the 60 second resend wait, which is the
 * right behaviour and has nothing to do with this test. The fixed code is
 * constant while the test number is set, so a code asked for a moment ago is
 * still the one to type; only a code already spent needs a new one. So: try,
 * and if the wait is in the way, wait it out rather than reporting a mysterious
 * 401 three checks later.
 */
async function signIn() {
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const result = await run(`(async () => {
      const asked = await fetch("/v1/auth/code", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ phone: ${JSON.stringify(PHONE)} }) });
      const verified = await fetch("/v1/auth/verify", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ phone: ${JSON.stringify(PHONE)}, code: ${JSON.stringify(CODE)} }) });
      return { asked: asked.status, verified: verified.status };
    })()`);
    if (result.verified === 200) return result;
    say(`  code request ${result.asked}, verify ${result.verified}, waiting for the resend window`);
    await new Promise((r) => setTimeout(r, 20_000));
  }
  return null;
}

const signedIn = await signIn();
check("signed in", signedIn !== null, true);
if (!signedIn) {
  say("  Could not sign in, so nothing below would mean anything.");
  socket.close();
  chrome.kill();
  process.exit(1);
}
say();

say("The form");
await goto(`${BASE}/business/new`);
check("four fields", await run("document.querySelectorAll('input').length"), 4);
check(
  "Create is disabled to start with",
  await run("document.querySelector('button').disabled"),
  true,
);
say();

say("A handle somebody already has");
await type(0, "Browser Check Kitchen");
await type(1, "auntieesis");
check(
  "says taken",
  await until(`document.body.innerText.includes("Taken. Try another.")`),
  true,
);
check("Create stays disabled", await run("document.querySelector('button').disabled"), true);
say();

say("A handle Plazed keeps");
await type(1, "orders");
check(
  "says so",
  await until(`document.body.innerText.includes("Plazed keeps that one")`),
  true,
);
check("Create stays disabled", await run("document.querySelector('button').disabled"), true);
say();

say("A handle with a space in it");
await type(1, "kofis grill");
check(
  "explains the rule",
  await until(`document.body.innerText.includes("Small letters, numbers and underscores only")`),
  true,
);
say();

say(`A free handle: ${handle}`);
await type(1, handle);
check("no complaint", await until(`!document.body.innerText.includes("Taken. Try another.")`), true);
check(
  "Create is still disabled without an area",
  await run("document.querySelector('button').disabled"),
  true,
);
await type(3, "Dzorwulu");
check(
  "and enabled once everything is filled in",
  await until(`document.querySelector('button').disabled === false`),
  true,
);
say();

say("Creating it");
await run("document.querySelector('button').click()");
check("lands on My business", await until(`location.pathname === "/business"`), true);
check(
  "which shows the new business",
  await until(`document.body.innerText.includes("Browser Check Kitchen")`),
  true,
);
check(
  "as not open yet",
  await run(`document.body.innerText.includes("Not open yet")`),
  true,
);
say();

say("A customer cannot see a draft");
await goto(`${BASE}/@${handle}`);
check(
  "its page is a 404",
  await run(`document.body.innerText.includes("404") || document.title.includes("404")`),
  true,
);
say();

socket.close();
chrome.kill();
say(failed === 0 ? `All checks passed. Created @${handle}.` : `${failed} FAILED`);
process.exit(failed === 0 ? 0 : 1);
