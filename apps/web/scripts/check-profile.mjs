import { spawn } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

/**
 * Clicks through Profile in a real Chrome at phone size.
 *
 *   npm run build && npm run start --workspace @plazed/web
 *   npm run check:profile --workspace @plazed/web
 *
 * Run it against a production build, not `next dev`. In dev the HMR socket can
 * fail under headless Chrome and then nothing hydrates, so every interactive
 * check fails for a reason that has nothing to do with the app.
 *
 * The sheet is a native <dialog> and the last bug in one was invisible to a
 * screenshot: closing it fired the same event a user closing it does. So this
 * taps the hamburger, checks the sheet actually opened, taps Log out, and
 * checks the session is really gone.
 */
const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const PORT = 9333;
const BASE = process.env.CHECK_BASE ?? "http://127.0.0.1:3000";

/**
 * Signing in needs a code, and a code normally arrives by SMS. So this runs on
 * the temporary test number (AUTH_TEST_PHONE and AUTH_TEST_CODE) and says so
 * plainly rather than pretending to pass when it cannot sign in. When those are
 * removed, this needs a different way in rather than a quiet skip.
 */
const PHONE = process.env.AUTH_TEST_PHONE;
const CODE = process.env.AUTH_TEST_CODE;
if (!PHONE || !CODE) {
  process.stdout.write(
    `Skipped: needs AUTH_TEST_PHONE and AUTH_TEST_CODE to sign in without an SMS.\n`,
  );
  process.exit(0);
}

const say = (m = "") => process.stdout.write(`${m}\n`);
let failed = 0;
function check(what, got, want) {
  const ok = got === want;
  if (!ok) failed += 1;
  say(`  ${ok ? "pass" : "FAIL"}  ${what}${ok ? "" : `  (got ${JSON.stringify(got)}, wanted ${JSON.stringify(want)})`}`);
}

const profile = mkdtempSync(join(tmpdir(), "plazed-chrome-"));
const chrome = spawn(
  CHROME,
  [
    "--headless=new",
    `--remote-debugging-port=${PORT}`,
    `--user-data-dir=${profile}`,
    "--window-size=390,844",
    "--no-first-run",
    "--no-default-browser-check",
    "about:blank",
  ],
  { stdio: "ignore" },
);

async function waitForChrome() {
  for (let i = 0; i < 60; i += 1) {
    try {
      const r = await fetch(`http://127.0.0.1:${PORT}/json/version`);
      if (r.ok) return (await r.json()).webSocketDebuggerUrl;
    } catch {}
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error("Chrome never opened a debugging port");
}

await waitForChrome();
const targets = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
const page = targets.find((t) => t.type === "page");
const socket = new WebSocket(page.webSocketDebuggerUrl);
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

/** Runs an expression in the page and hands back its value. */
async function run(expression) {
  const res = await send("Runtime.evaluate", {
    expression,
    awaitPromise: true,
    returnByValue: true,
  });
  if (res.result?.exceptionDetails) {
    throw new Error(res.result.exceptionDetails.exception?.description ?? "page threw");
  }
  return res.result?.result?.value;
}

/** Clicks until something actually happens, because a click before React has
 *  hydrated hits a plain button with no handler on it and does nothing. */
async function clickUntil(clickExpr, condition, tries = 40) {
  for (let i = 0; i < tries; i += 1) {
    await run(clickExpr).catch(() => {});
    await new Promise((r) => setTimeout(r, 250));
    if (await run(condition).catch(() => false)) return true;
  }
  return false;
}

async function goto(url) {
  await send("Page.navigate", { url });
  for (let i = 0; i < 80; i += 1) {
    await new Promise((r) => setTimeout(r, 150));
    const ready = await run("document.readyState").catch(() => null);
    if (ready === "complete") return;
  }
}

await send("Page.enable");
await send("Runtime.enable");

say("Signing in inside the browser, so it holds a real session cookie");
await goto(`${BASE}/signin`);
await run(
  `(async () => {
     await fetch("/v1/auth/code", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ phone: "${PHONE}" }) });
     const r = await fetch("/v1/auth/verify", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ phone: "${PHONE}", code: "${CODE}" }) });
     return r.status;
   })()`,
);
check("signed in", await run(`fetch("/v1/auth/me").then(r => r.status)`), 200);
say();

say("Profile");
await goto(`${BASE}/profile`);
check("shows the name", await run(`document.body.innerText.includes("Edward Twumasi")`), true);
check("has a Menu button", await run(`!!document.querySelector('[aria-label="Menu"]')`), true);
check(
  "the sheet is closed to start with",
  await run(`!!document.querySelector("dialog")?.open`),
  false,
);
say();

say("Tapping the hamburger");
const opened = await clickUntil(
  `document.querySelector('[aria-label="Menu"]').click()`,
  `!!document.querySelector("dialog")?.open`,
);
check("the sheet opened", opened, true);
check(
  "it is the Menu",
  await run(`document.querySelector("dialog h2").innerText.trim()`),
  "Menu",
);
check(
  "every row Edward picked is there",
  await run(
    `["Account settings","Payment methods","Contact support","Terms of Service","Privacy Policy","Community Guidelines","Log out"].every(t => document.querySelector("dialog").innerText.includes(t))`,
  ),
  true,
);
check(
  "Log out is the brand red",
  await run(
    `(() => {
       const b = [...document.querySelectorAll("dialog button")].find(x => x.innerText.trim().startsWith("Log out"));
       return getComputedStyle(b).color;
     })()`,
  ),
  "rgb(209, 58, 31)",
);
check(
  "every row is at least 44px tall",
  await run(
    `[...document.querySelectorAll("dialog li > *")].every(el => el.getBoundingClientRect().height >= 44)`,
  ),
  true,
);
say();

say("Closing it with the X");
await clickUntil(
  `document.querySelector('dialog [aria-label="Close"]').click()`,
  `!document.querySelector("dialog")?.open`,
);
await new Promise((r) => setTimeout(r, 400));
check("the sheet closed", await run(`!!document.querySelector("dialog")?.open`), false);
check("still signed in", await run(`fetch("/v1/auth/me").then(r => r.status)`), 200);
say();

say("Logging out for real");
await clickUntil(
  `document.querySelector('[aria-label="Menu"]').click()`,
  `!!document.querySelector("dialog")?.open`,
);
await run(
  `[...document.querySelectorAll("dialog button")].find(x => x.innerText.trim().startsWith("Log out")).click()`,
);
for (let i = 0; i < 40; i += 1) {
  await new Promise((r) => setTimeout(r, 250));
  if ((await run(`fetch("/v1/auth/me").then(r => r.status)`).catch(() => 0)) === 401) break;
}
check("the session is gone", await run(`fetch("/v1/auth/me").then(r => r.status)`), 401);
check("landed on the Feed", await run(`location.pathname`), "/");
await goto(`${BASE}/profile`);
check(
  "Profile now offers Sign in",
  await run(`document.body.innerText.includes("Sign in")`),
  true,
);
check(
  "and no longer shows the old name",
  await run(`document.body.innerText.includes("Edward Twumasi")`),
  false,
);
say();

socket.close();
chrome.kill();
say(failed === 0 ? "All checks passed." : `${failed} FAILED`);
process.exit(failed === 0 ? 0 : 1);
