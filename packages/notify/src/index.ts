import { ARKESEL, arkeselSender } from "./arkesel.ts";
import { masked, type SmsResult, type SmsSender } from "./sms.ts";
import { terminalSender } from "./terminal.ts";

export { signInCodeMessage } from "./sign-in-code.ts";
export { masked, type Delivered, type SmsResult, type SmsSender } from "./sms.ts";
export { ARKESEL, arkeselSender } from "./arkesel.ts";
export { terminalSender } from "./terminal.ts";

/** Which provider a stored message id belongs to. One today, more later. */
export const TERMINAL = "terminal";

/**
 * Where the provider reports what happened to a message.
 *
 * The secret is a path segment rather than a query parameter because Arkesel
 * appends `?sms_id=..&status=..` itself, and a URL that already has a query
 * string is a good way to find out how a provider joins two of them. Anyone can
 * reach this URL, so the secret is what stops a stranger marking codes dead.
 */
function callbackUrl(): string | undefined {
  const base = process.env.SMS_CALLBACK_BASE?.trim().replace(/\/+$/, "");
  const secret = process.env.SMS_CALLBACK_SECRET?.trim();
  if (!base || !secret) return undefined;
  return `${base}/v1/sms/delivery/${encodeURIComponent(secret)}`;
}

/** The provider this copy of the app is using, for recording against a code. */
export function smsProvider(): string {
  return process.env.ARKESEL_API_KEY?.trim() ? ARKESEL : TERMINAL;
}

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
    cached = arkeselSender({ apiKey, senderId, callbackUrl: callbackUrl() });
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
