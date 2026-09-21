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

export async function saveCode(input: {
  phone: string;
  codeHash: string;
  channel: Channel;
  expiresAt: Date;
  requestIp: string | null;
}): Promise<void> {
  await write(
    `insert into verification_codes (id, phone, code_hash, channel, expires_at, request_ip)
     values ($1, $2, $3, $4, $5, $6)`,
    [newId(), input.phone, input.codeHash, input.channel, input.expiresAt, input.requestIp],
  );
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
