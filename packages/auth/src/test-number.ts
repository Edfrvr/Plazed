import { isCode, isE164 } from "@plazed/core";

/**
 * TEMPORARY. One phone number that signs in without an SMS.
 *
 * Why it exists: Arkesel holds every message in "PENDING APPROVAL" until the
 * networks clear the sender ID, which takes days to weeks. Until then the live
 * site charges a credit per code and delivers nothing, so there is no way to get
 * past sign-in on a real phone and no way to build anything behind it.
 *
 * **Delete both variables the day the sender ID is approved.** Nothing else has
 * to change: with them unset this file does nothing at all.
 *
 * What it deliberately does NOT do. It does not touch how a code is checked. It
 * only decides what the code for this one number is, and skips the message. So:
 *
 * - Every other number is completely unaffected and still needs a real message.
 * - The code still expires after 10 minutes, still dies after 5 wrong guesses,
 *   is still single use, and is still stored only as an HMAC.
 * - `verifyCode` has no idea this exists, so there is no branch in it that could
 *   be reached by any other number.
 *
 * The honest risk: anyone who knows both the number and the fixed code can sign
 * in as that person, on production, for as long as the variables are set. That is
 * why the code is random rather than something like 123456, why it is one number
 * rather than a pattern, and why every use is written to the log.
 */
export type TestNumber = { phone: string; code: string };

let warned = false;

export function matchTestNumber(phone: string): TestNumber | null {
  const wanted = process.env.AUTH_TEST_PHONE?.trim();
  const code = process.env.AUTH_TEST_CODE?.trim();

  // Both, or nothing. Half of it set is a mistake, not a configuration.
  if (!wanted || !code) return null;

  // Malformed means off, never "let everyone in". A typo in either variable must
  // fail closed, because the failure that matters here is the permissive one.
  if (!isE164(wanted) || !isCode(code)) {
    if (!warned) {
      warned = true;
      process.stderr.write(
        "AUTH_TEST_PHONE or AUTH_TEST_CODE is not valid, so the test number is off. " +
          "The phone must be E.164 (+233...) and the code exactly six digits.\n",
      );
    }
    return null;
  }

  if (phone !== wanted) return null;
  return { phone: wanted, code };
}
