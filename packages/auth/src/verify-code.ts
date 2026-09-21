import { MAX_CODE_ATTEMPTS, isCode, isE164 } from "@plazed/core";
import {
  consumeCode,
  countAttempt,
  createAccount,
  hashCode,
  newestCode,
  sameHash,
  type Account,
} from "@plazed/db";

export type VerifyResult =
  | { ok: true; account: Account }
  | { ok: false; reason: "bad-number" | "bad-code" | "no-code" | "expired" | "used" }
  | { ok: false; reason: "wrong"; attemptsLeft: number }
  | { ok: false; reason: "too-many-attempts" };

/**
 * Checks a code and, if it is right, makes sure the account exists.
 *
 * The number is proved here, so `phone_verified_at` is set. Google and Apple
 * come in through a different door and do not set it (D18): we have their
 * number but never proved it.
 */
export async function verifyCode(input: { phone: string; code: string }): Promise<VerifyResult> {
  if (!isE164(input.phone)) return { ok: false, reason: "bad-number" };
  if (!isCode(input.code)) return { ok: false, reason: "bad-code" };

  const stored = await newestCode(input.phone);
  if (!stored) return { ok: false, reason: "no-code" };
  if (stored.expiresAt.getTime() <= Date.now()) return { ok: false, reason: "expired" };
  if (stored.attempts >= MAX_CODE_ATTEMPTS) return { ok: false, reason: "too-many-attempts" };

  if (!sameHash(stored.codeHash, hashCode(input.code))) {
    const attempts = await countAttempt(stored.id);
    const attemptsLeft = Math.max(0, MAX_CODE_ATTEMPTS - attempts);
    return attemptsLeft === 0
      ? { ok: false, reason: "too-many-attempts" }
      : { ok: false, reason: "wrong", attemptsLeft };
  }

  // Spending the code is what stops the same six digits being replayed. If
  // another request got there first, this one is not a sign-in.
  if (!(await consumeCode(stored.id))) return { ok: false, reason: "used" };

  return { ok: true, account: await createAccount(input.phone, true) };
}
