import { arkeselSender } from "./arkesel.ts";
import { masked, type SmsResult, type SmsSender } from "./sms.ts";
import { terminalSender } from "./terminal.ts";

export { signInCodeMessage } from "./sign-in-code.ts";
export { masked, type Delivered, type SmsResult, type SmsSender } from "./sms.ts";
export { arkeselSender } from "./arkesel.ts";
export { terminalSender } from "./terminal.ts";

/** Registered with the networks, so it cannot be changed on a whim. */
const DEFAULT_SENDER_ID = "Plazed";

let cached: SmsSender | null = null;

/**
 * The sender this copy of the app should use.
 *
 * With a key, Arkesel. Without one, the terminal, which is only ever right on a
 * laptop. Production with no key does not quietly fall back to printing: it
 * fails every send with a reason that says why, because an app that cannot text
 * anybody while reporting success is an app where every customer is stuck on the
 * code screen and nothing in the logs looks wrong.
 *
 * Built once and kept, so a sender ID that is too long is caught on the first
 * request rather than being checked again on every one.
 */
export function smsSender(): SmsSender {
  if (cached) return cached;

  const apiKey = process.env.ARKESEL_API_KEY?.trim();
  const senderId = process.env.ARKESEL_SENDER_ID?.trim() || DEFAULT_SENDER_ID;

  if (apiKey) {
    cached = arkeselSender({ apiKey, senderId });
  } else if (process.env.NODE_ENV === "production") {
    cached = notConfigured;
  } else {
    cached = terminalSender();
  }

  return cached;
}

const notConfigured: SmsSender = async (to) => {
  process.stderr.write(
    `Cannot text ${masked(to)}: ARKESEL_API_KEY is not set on this deployment.\n`,
  );
  return { ok: false, reason: "no sms provider is configured", delivered: "no" } satisfies SmsResult;
};

/** For tests and for switching provider without restarting. */
export function resetSmsSender(): void {
  cached = null;
}
