import { deliveryOutcome } from "@plazed/core";
import { recordDelivery } from "@plazed/db";
import { masked } from "@plazed/notify";

/**
 * What to do when the provider finally says what happened to a message.
 *
 * This exists because "we accepted it" and "a phone received it" are different
 * facts, and until now only the first one reached us. On 2026-09-21 every
 * message sat unsent while the account was charged, and on 2026-09-22 a real
 * code took about 30 minutes, by which time it had expired. Both looked like
 * success from inside the app.
 */
export type DeliveryReportResult =
  | { ok: true; outcome: string; matched: boolean }
  | { ok: false; reason: "bad-report" };

export async function handleDeliveryReport(input: {
  messageId: string;
  status: string;
}): Promise<DeliveryReportResult> {
  const messageId = input.messageId.trim();
  const status = input.status.trim();
  if (!messageId || !status) return { ok: false, reason: "bad-report" };

  const outcome = deliveryOutcome(status);

  /**
   * Only a reported failure kills the code, and it is expired rather than
   * deleted: the message was already paid for, and the row is what the hourly
   * limits are counted from. A status we do not recognise changes nothing, per
   * Arkesel's own advice that their list is incomplete. Killing codes on a
   * status we have never seen would break sign-in for everybody at once.
   */
  const record = await recordDelivery({ messageId, status, expire: outcome === "failed" });

  if (!record) {
    // Normal, not an error: reports arrive for codes that have been cleaned up,
    // and anyone who finds the URL can post an id that was never ours.
    return { ok: true, outcome, matched: false };
  }

  // Logged because a customer waiting on a code that will never come is
  // invisible otherwise. The number is masked and the code is never involved.
  if (outcome === "failed") {
    process.stderr.write(
      `SMS to ${masked(record.phone)} was not delivered (${status}). ` +
        `The code is now dead${record.wasLive ? " and somebody was waiting for it" : ""}.\n`,
    );
  } else if (outcome === "unknown") {
    process.stderr.write(
      `Unknown delivery status "${status}" for ${masked(record.phone)}. ` +
        "Recorded and acted on in no way. Worth checking against the provider's list.\n",
    );
  }

  return { ok: true, outcome, matched: true };
}
