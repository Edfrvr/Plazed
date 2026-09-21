import { newId } from "@plazed/core";
import { read, write } from "./client.ts";

export async function createSession(input: {
  accountId: string;
  tokenHash: string;
  expiresAt: Date;
  userAgent: string | null;
}): Promise<void> {
  await write(
    `insert into sessions (id, account_id, token_hash, expires_at, user_agent)
     values ($1, $2, $3, $4, $5)`,
    [newId(), input.accountId, input.tokenHash, input.expiresAt, input.userAgent],
  );
}

/** The account behind a cookie, or null if the token is unknown or worn out. */
export async function findSessionAccountId(tokenHash: string): Promise<string | null> {
  const rows = await read<{ account_id: string }>(
    "select account_id from sessions where token_hash = $1 and expires_at > now()",
    [tokenHash],
  );
  return rows[0]?.account_id ?? null;
}

/**
 * Notes that the session is still in use, but only once a day. Writing on every
 * request would turn every page view into a database write, which is the kind of
 * thing that is invisible at a hundred customers and ruinous at a million.
 */
export async function touchSession(tokenHash: string): Promise<void> {
  await write(
    `update sessions set last_seen_at = now()
     where token_hash = $1 and last_seen_at < now() - interval '1 day'`,
    [tokenHash],
  );
}

export async function deleteSession(tokenHash: string): Promise<void> {
  await write("delete from sessions where token_hash = $1", [tokenHash]);
}
