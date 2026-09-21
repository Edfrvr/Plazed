import {
  CODE_LIFETIME_MS,
  MAX_CODES_PER_HOUR,
  MAX_CODES_PER_HOUR_PER_IP,
  RESEND_WAIT_MS,
  isE164,
  newCode,
} from "@plazed/core";
import {
  countCodesForIpSince,
  countCodesSince,
  discardCode,
  hashCode,
  lastCodeAt,
  saveCode,
  type Channel,
} from "@plazed/db";
import { signInCodeMessage, smsSender, type SmsSender } from "@plazed/notify";

export type RequestCodeResult =
  | { ok: true; expiresAt: Date; resendAfterMs: number }
  | { ok: false; reason: "bad-number" }
  | { ok: false; reason: "wait"; waitMs: number }
  | { ok: false; reason: "too-many" }
  | { ok: false; reason: "send-failed"; retryable: boolean };

/**
 * Asks for a code for one number.
 *
 * The limits are checked before anything is made, because a code that has been
 * created has already cost money to send. Three separate walls: one tap cannot
 * send two messages, one number cannot pull five an hour, and one internet
 * address cannot farm codes across many numbers. O1 asks for all three.
 */
export async function requestCode(input: {
  phone: string;
  ip: string | null;
  channel: Channel;
  /** Passed in by tests. Left out, the provider is chosen from the environment. */
  send?: SmsSender;
}): Promise<RequestCodeResult> {
  if (!isE164(input.phone)) return { ok: false, reason: "bad-number" };

  const last = await lastCodeAt(input.phone);
  if (last) {
    const since = Date.now() - last.getTime();
    if (since < RESEND_WAIT_MS) {
      return { ok: false, reason: "wait", waitMs: RESEND_WAIT_MS - since };
    }
  }

  const hourAgo = new Date(Date.now() - 60 * 60 * 1000);
  if ((await countCodesSince(input.phone, hourAgo)) >= MAX_CODES_PER_HOUR) {
    return { ok: false, reason: "too-many" };
  }
  if (
    input.ip &&
    (await countCodesForIpSince(input.ip, hourAgo)) >= MAX_CODES_PER_HOUR_PER_IP
  ) {
    return { ok: false, reason: "too-many" };
  }

  const code = newCode();
  const expiresAt = new Date(Date.now() + CODE_LIFETIME_MS);

  // Stored before it is sent, so a message that goes out always has something
  // behind it to check against. The other order would let a customer hold a code
  // the database has never heard of.
  const id = await saveCode({
    phone: input.phone,
    codeHash: hashCode(code),
    channel: input.channel,
    expiresAt,
    requestIp: input.ip,
  });

  /**
   * The code never leaves this function. It goes to the phone, and only an HMAC
   * of it is in the database, so there is no path by which it can reach an HTTP
   * response, a log or the caller.
   */
  const send = input.send ?? smsSender();
  const sent = await send(input.phone, signInCodeMessage(code));

  if (!sent.ok) {
    /**
     * Only thrown away when the provider is certain it sent nothing. After a
     * timeout the message may well be on its way, so the row stays and the code
     * keeps working for whoever is holding it. The customer is told to wait for
     * it rather than being handed a fresh one that invalidates nothing.
     */
    if (sent.delivered === "no") {
      await discardCode(id);
      return { ok: false, reason: "send-failed", retryable: true };
    }
    return { ok: false, reason: "send-failed", retryable: false };
  }

  return { ok: true, expiresAt, resendAfterMs: RESEND_WAIT_MS };
}
