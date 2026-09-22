/**
 * What a provider's delivery status actually means for a sign-in code.
 *
 * Arkesel's own guide lists DELIVERED, SUBMITTED, QUEUED, EXPIRED,
 * NOT_DELIVERED and PROHIBITED, and then says plainly that this is not a
 * complete list and that unfamiliar values should be put aside for review
 * rather than acted on. PENDING APPROVAL turned up in practice and is in none
 * of their lists.
 *
 * So this maps only what we have been told, and everything else becomes
 * `unknown`, which is recorded and acted on in no way at all. Treating a status
 * we do not recognise as a failure would kill codes that are on their way;
 * treating it as success would hide a real problem. Neither guess is worth
 * making when the cost of waiting is one line in a log.
 */
export type DeliveryOutcome = "delivered" | "failed" | "pending" | "unknown";

const DELIVERED = ["DELIVERED"];

/** The message will not arrive. Reported by the network, not by us guessing. */
const FAILED = ["EXPIRED", "NOT_DELIVERED", "PROHIBITED", "REJECTED", "UNDELIVERABLE"];

/** Accepted, not yet arrived. Normal for a few seconds, a problem for an hour. */
const PENDING = ["SUBMITTED", "QUEUED", "PENDING APPROVAL", "PENDING", "ACCEPTED"];

export function deliveryOutcome(status: string): DeliveryOutcome {
  // Providers are inconsistent about case and about space against underscore,
  // and a status that differs only by formatting is the same status.
  const normal = status.trim().toUpperCase().replace(/[\s-]+/g, "_");
  const has = (list: string[]) => list.some((one) => one.replace(/[\s-]+/g, "_") === normal);

  if (has(DELIVERED)) return "delivered";
  if (has(FAILED)) return "failed";
  if (has(PENDING)) return "pending";
  return "unknown";
}
