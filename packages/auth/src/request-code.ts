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
  hashCode,
  lastCodeAt,
  saveCode,
  type Channel,
} from "@plazed/db";

export type RequestCodeResult =
  | { ok: true; expiresAt: Date; resendAfterMs: number }
  | { ok: false; reason: "bad-number" }
  | { ok: false; reason: "wait"; waitMs: number }
  | { ok: false; reason: "too-many" };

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
  await saveCode({
    phone: input.phone,
    codeHash: hashCode(code),
    channel: input.channel,
    expiresAt,
    requestIp: input.ip,
  });

  // Sending it is O1 (WhatsApp first, SMS as the fallback), which is not built.
  // Until it is, the code appears in the terminal running the app so the flow
  // can be walked through. It is written here, once, rather than handed back to
  // the caller, so there is no way for it to end up in an HTTP response.
  if (process.env.NODE_ENV !== "production") {
    process.stdout.write(`\n  Sign-in code for ${input.phone}: ${code}\n\n`);
  }

  return { ok: true, expiresAt, resendAfterMs: RESEND_WAIT_MS };
}
