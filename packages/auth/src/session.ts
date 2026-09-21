import { SESSION_LIFETIME_MS, newSessionToken } from "@plazed/core";
import {
  createSession,
  deleteSession,
  findAccountById,
  findSessionAccountId,
  hashToken,
  touchSession,
  type Account,
} from "@plazed/db";

export type StartedSession = { token: string; expiresAt: Date };

/**
 * Starts a session. The caller gets the raw token to put in the cookie; only its
 * hash is stored, so the sessions table is not a list of keys to other people's
 * accounts.
 */
export async function startSession(
  accountId: string,
  userAgent: string | null,
): Promise<StartedSession> {
  const token = newSessionToken();
  const expiresAt = new Date(Date.now() + SESSION_LIFETIME_MS);
  await createSession({ accountId, tokenHash: hashToken(token), expiresAt, userAgent });
  return { token, expiresAt };
}

/** The account behind a cookie, or null. */
export async function accountForToken(token: string): Promise<Account | null> {
  const hash = hashToken(token);
  const accountId = await findSessionAccountId(hash);
  if (!accountId) return null;
  await touchSession(hash);
  return findAccountById(accountId);
}

export async function endSession(token: string): Promise<void> {
  await deleteSession(hashToken(token));
}
