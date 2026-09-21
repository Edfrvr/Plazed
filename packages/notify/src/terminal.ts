import type { SmsSender } from "./sms.ts";

/**
 * Development only: the message goes to the terminal running the app.
 *
 * It exists so the whole sign-in flow can be walked through on this machine
 * without spending money or waiting for a network. It is chosen only when no API
 * key is set, and production refuses to use it (see `index.ts`), because a
 * production app printing codes into a log nobody reads is an app where nobody
 * can sign in and nothing looks broken.
 */
export function terminalSender(): SmsSender {
  return async function send(to, message) {
    process.stdout.write(`\n  SMS to ${to}\n  ${message}\n\n`);
    return { ok: true, id: null };
  };
}
