/**
 * One text message to one phone, and nothing else.
 *
 * Kept as a single function type so the provider is a two-way door. Arkesel is
 * the first one (O1), chosen on price: GH₵0.0219 to GH₵0.0310 per message
 * against Twilio's $0.3741 to Ghana. Swapping it is a new file next to
 * `arkesel.ts` and one environment variable, because nothing above this layer
 * knows who sends the message.
 */
export type SmsSender = (to: string, message: string) => Promise<SmsResult>;

export type SmsResult =
  | { ok: true; id: string | null }
  | { ok: false; reason: string; delivered: Delivered };

/**
 * Whether the message definitely did not go out, or we cannot tell.
 *
 * This is the difference between a refusal we can act on and a timeout we
 * cannot. A rejected request has cost nothing and sent nothing, so the code
 * behind it can be thrown away and the customer can try again immediately. A
 * request that timed out may well have been delivered and charged for, so the
 * code has to stay valid, because the customer may be holding it.
 *
 * Guessing either way is what causes the two worst outcomes: a customer locked
 * out for a minute by a message that never arrived, or a customer holding a code
 * that no longer works.
 */
export type Delivered = "no" | "unknown";

/** A number with its middle hidden, for logs. A log is not a place for a number. */
export function masked(phone: string): string {
  return phone.length <= 7 ? "***" : `${phone.slice(0, 5)}***${phone.slice(-2)}`;
}
