import { newId } from "@plazed/core";
import { read, write } from "./client.ts";

export type Channel = "whatsapp" | "sms";

export type StoredCode = {
  id: string;
  codeHash: string;
  expiresAt: Date;
  attempts: number;
};

type Row = { id: string; code_hash: string; expires_at: Date; attempts: number };

/** Returns the new row's id, so a code that could not be sent can be thrown away. */
export async function saveCode(input: {
  phone: string;
  codeHash: string;
  channel: Channel;
  expiresAt: Date;
  requestIp: string | null;
}): Promise<string> {
  const id = newId();
  await write(
    `insert into verification_codes (id, phone, code_hash, channel, expires_at, request_ip)
     values ($1, $2, $3, $4, $5, $6)`,
    [id, input.phone, input.codeHash, input.channel, input.expiresAt, input.requestIp],
  );
  return id;
}

/**
 * Removes a code whose message was refused before it went anywhere.
 *
 * Deleted rather than expired, because the row is also what the resend wait and
 * the hourly limits are counted from. Left in place, a network that refused to
 * carry the message would lock the customer out of trying again for a minute,
 * and five refusals would lock them out for an hour, for messages that never
 * existed and cost nothing.
 *
 * Only ever called when the provider is certain nothing was sent. A message that
 * may have been delivered keeps its row, so a code the customer is holding still
 * works.
 */
export async function discardCode(id: string): Promise<void> {
  await write("delete from verification_codes where id = $1 and consumed_at is null", [id]);
}

/**
 * The newest code still worth checking. Older ones are left alone rather than
 * deleted: asking for a second code must not make the first one a way in, and
 * the rows are what the hourly limits are counted from.
 */
export async function newestCode(phone: string): Promise<StoredCode | null> {
  const rows = await read<Row>(
    `select id, code_hash, expires_at, attempts
     from verification_codes
     where phone = $1 and consumed_at is null
     order by created_at desc
     limit 1`,
    [phone],
  );
  const row = rows[0];
  return row
    ? { id: row.id, codeHash: row.code_hash, expiresAt: row.expires_at, attempts: row.attempts }
    : null;
}

export async function countCodesSince(phone: string, since: Date): Promise<number> {
  const rows = await read<{ count: string }>(
    "select count(*)::text as count from verification_codes where phone = $1 and created_at > $2",
    [phone, since],
  );
  return Number(rows[0]?.count ?? 0);
}

export async function countCodesForIpSince(ip: string, since: Date): Promise<number> {
  const rows = await read<{ count: string }>(
    "select count(*)::text as count from verification_codes where request_ip = $1 and created_at > $2",
    [ip, since],
  );
  return Number(rows[0]?.count ?? 0);
}

/** When the last code for this number was asked for, for the resend wait. */
export async function lastCodeAt(phone: string): Promise<Date | null> {
  const rows = await read<{ created_at: Date }>(
    "select created_at from verification_codes where phone = $1 order by created_at desc limit 1",
    [phone],
  );
  return rows[0]?.created_at ?? null;
}

/** Counts a wrong guess. Returns the new total, so the caller can stop at the limit. */
export async function countAttempt(id: string): Promise<number> {
  const rows = await write<{ attempts: number }>(
    "update verification_codes set attempts = attempts + 1 where id = $1 returning attempts",
    [id],
  );
  return rows[0]?.attempts ?? 0;
}

/**
 * Spends the code. The `consumed_at is null` test is the whole point: two
 * requests arriving together both read the same unused code, and only one of
 * them gets a row back, so a code can never be used twice.
 */
export async function consumeCode(id: string): Promise<boolean> {
  const rows = await write<{ id: string }>(
    "update verification_codes set consumed_at = now() where id = $1 and consumed_at is null returning id",
    [id],
  );
  return rows.length === 1;
}
