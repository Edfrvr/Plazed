import { masked, type Delivered, type SmsResult, type SmsSender } from "./sms.ts";

/**
 * Arkesel, the first SMS provider (O1).
 *
 * Their own OTP product is deliberately not used. It generates, holds and checks
 * the code for GH₵0.035, all of which already exists in `@plazed/auth` and
 * `@plazed/db`, where the code is stored only as an HMAC and the attempt limits
 * live. Using theirs would mean paying more to hand a third party the one secret
 * that opens an account. So this sends a plain message and nothing else.
 *
 * Endpoint and request shape from https://arkesel.com/developer-api/sms-api/
 * (checked 2026-09-21).
 */
const ENDPOINT = "https://sms.arkesel.com/api/v2/sms/send";

/** Long enough for a slow network, short enough not to hold a request open. */
const TIMEOUT_MS = 10_000;

/** Ghana's networks cap an alphanumeric sender ID at 11 characters. */
const MAX_SENDER_ID = 11;

export const ARKESEL = "arkesel";

export function arkeselSender(config: {
  apiKey: string;
  senderId: string;
  /**
   * Where Arkesel should report what happened to the message. Without it we
   * only ever learn that they accepted one, which is not the same as a phone
   * receiving it, and is how a 30 minute delivery went unnoticed.
   */
  callbackUrl?: string;
  /** Pointed at a local server by the tests. Never set in the app. */
  endpoint?: string;
}): SmsSender {
  const endpoint = config.endpoint ?? ENDPOINT;
  const senderId = config.senderId.trim();
  if (!senderId) throw new Error("ARKESEL_SENDER_ID is empty.");
  if (senderId.length > MAX_SENDER_ID) {
    throw new Error(
      `Sender ID "${senderId}" is ${senderId.length} characters. Ghana's networks allow ${MAX_SENDER_ID}.`,
    );
  }

  return async function send(to, message): Promise<SmsResult> {
    let response: Response;
    try {
      response = await fetch(endpoint, {
        method: "POST",
        headers: { "api-key": config.apiKey, "content-type": "application/json" },
        body: JSON.stringify({
          sender: senderId,
          message,
          recipients: [to],
          ...(config.callbackUrl ? { callback_url: config.callbackUrl } : {}),
        }),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
    } catch (error) {
      // Nothing came back, so there is no way to know whether the message went.
      const reason = error instanceof Error ? error.message : "network error";
      return fail(to, `no reply from Arkesel: ${reason}`, "unknown");
    }

    const body = await response.text().catch(() => "");

    // A rejection is a refusal to send: nothing left, nothing charged. A server
    // error on their side may have been accepted before it broke, so it is not.
    const delivered: Delivered = response.status >= 400 && response.status < 500 ? "no" : "unknown";

    if (!response.ok) {
      return fail(to, `Arkesel returned ${response.status}: ${trim(body)}`, delivered);
    }

    /**
     * Only `status` is trusted. Arkesel's own pages disagree about whether
     * `data` is an object or an array of one entry per recipient, so reading
     * into it would break on a shape we were never promised. A 200 that does not
     * say success is a failure, whatever else it contains.
     */
    let status: unknown;
    let id: string | null = null;
    try {
      const parsed: unknown = JSON.parse(body);
      if (parsed && typeof parsed === "object") {
        status = (parsed as { status?: unknown }).status;
        id = readId((parsed as { data?: unknown }).data);
      }
    } catch {
      return fail(to, `Arkesel sent a 200 that is not JSON: ${trim(body)}`, "unknown");
    }

    if (status !== "success") {
      return fail(to, `Arkesel refused: ${trim(body)}`, "no");
    }

    return { ok: true, id };
  };
}

/** The message id if it is somewhere obvious, for matching against their dashboard. */
function readId(data: unknown): string | null {
  const entry = Array.isArray(data) ? data[0] : data;
  if (entry && typeof entry === "object") {
    const value = (entry as { id?: unknown }).id;
    if (typeof value === "string") return value;
  }
  return null;
}

/** Their reply, shortened. A whole error page in a log buries everything else. */
function trim(body: string): string {
  const flat = body.replace(/\s+/g, " ").trim();
  return flat.length > 200 ? `${flat.slice(0, 200)}...` : flat;
}

function fail(to: string, reason: string, delivered: Delivered): SmsResult {
  // The number is masked and the message is never logged, because the message is
  // the code. A log that holds the code is a log that opens accounts.
  process.stderr.write(`SMS to ${masked(to)} failed (${delivered} send): ${reason}\n`);
  return { ok: false, reason, delivered };
}
