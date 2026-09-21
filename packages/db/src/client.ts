import { Pool, type PoolClient, type QueryResultRow } from "pg";
import { SUPABASE_ROOT_CA_2021 } from "./ca.ts";

/**
 * One database, two ways in.
 *
 * Reads and writes are separate from the first line of code even though both
 * point at the same Postgres today (P5). When the Feed gets heavy enough to
 * need a read replica, that becomes one extra environment variable instead of
 * weeks of reading every query to work out which ones are safe to move.
 */
type Kind = "read" | "write";

const pools = new Map<Kind, Pool>();

/**
 * TLS settings that arrive inside the connection string are thrown away.
 *
 * `pg` merges a parsed connection string over the options we hand it
 * (`Object.assign({}, config, parse(config.connectionString))`), so a single
 * `?sslmode=require` in an environment variable silently replaces the whole
 * `ssl` object below, certificate authority included. What that does then
 * depends on the version of `pg`: 8.23 verifies and prints a deprecation
 * warning saying the meaning will change, and older ones simply stopped
 * verifying. Neither is something a copied and pasted dashboard URL should be
 * able to decide.
 *
 * So the query string loses its say and `ssl()` is the only thing that decides.
 */
const TLS_PARAMS = ["ssl", "sslmode", "sslrootcert", "sslcert", "sslkey", "sslnegotiation"];

function withoutTlsParams(url: string): string {
  try {
    const parsed = new URL(url);
    for (const name of TLS_PARAMS) parsed.searchParams.delete(name);
    return parsed.toString();
  } catch {
    // An unparseable URL is left alone rather than damaged by a blind cut.
    return url;
  }
}

function connectionString(kind: Kind): string {
  const url =
    kind === "read"
      ? process.env.DATABASE_URL_READ ?? process.env.DATABASE_URL
      : process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL is not set. Copy .env.example to .env.local.");
  }
  return withoutTlsParams(url);
}

type SslOptions = { ca?: string; rejectUnauthorized: boolean };

/** The host on its own, so a password full of punctuation cannot confuse it. */
function hostOf(url: string): string {
  try {
    return new URL(url).hostname.toLowerCase();
  } catch {
    const afterCredentials = url.split("@").at(-1) ?? "";
    const beforePath = afterCredentials.split("/").at(0) ?? "";
    return (beforePath.split(":").at(0) ?? "").toLowerCase();
  }
}

function isLocal(host: string): boolean {
  return host === "127.0.0.1" || host === "localhost" || host === "::1";
}

/**
 * The local development database is on this machine and speaks plain Postgres.
 * Anything else is across the internet, must be encrypted, and must prove who
 * it is. `rejectUnauthorized` is true everywhere it applies, so a certificate
 * we cannot verify is a refused connection rather than a quiet downgrade.
 *
 * Supabase signs its database certificates with its own root, which no
 * operating system trusts, so that root ships with us (see `ca.ts`). Every
 * other host is checked against the system's own authorities instead, which is
 * what keeps the provider a two-way door (P5): pointing `DATABASE_URL` at a
 * Postgres somewhere else needs no change here.
 *
 * `DATABASE_CA_CERT` overrides both. It exists so that a certificate rotation
 * can be fixed by setting one variable, rather than needing a deploy while
 * every database call is failing.
 */
function ssl(url: string): false | SslOptions {
  const host = hostOf(url);
  if (isLocal(host)) return false;

  const override = process.env.DATABASE_CA_CERT?.trim();
  if (override) return { ca: override, rejectUnauthorized: true };

  const supabase = host.endsWith(".supabase.com") || host.endsWith(".supabase.co");
  if (supabase) return { ca: SUPABASE_ROOT_CA_2021, rejectUnauthorized: true };

  return { rejectUnauthorized: true };
}

function pool(kind: Kind): Pool {
  const existing = pools.get(kind);
  if (existing) return existing;

  const url = connectionString(kind);
  const created = new Pool({
    connectionString: url,
    ssl: ssl(url),
    // A serverless function serves one request at a time, so a large pool only
    // hoards connections that a small Postgres instance does not have. This is
    // also why the connection string must be the pooled one.
    max: Number(process.env.DATABASE_POOL_MAX ?? 4),
    idleTimeoutMillis: 10_000,
    connectionTimeoutMillis: 10_000,
    // A query that hangs must not hold a connection all day; better to fail the
    // one request than to run the whole app out of connections. A migration that
    // rewrites a large table legitimately takes longer, so it raises this.
    statement_timeout: Number(process.env.DATABASE_STATEMENT_TIMEOUT_MS ?? 15_000),
  });

  // Postgres can drop an idle connection at any time. Without a listener, that
  // arrives as an unhandled error and takes the process down with it.
  created.on("error", () => {});

  pools.set(kind, created);
  return created;
}

export async function read<T extends QueryResultRow>(
  sql: string,
  values: readonly unknown[] = [],
): Promise<T[]> {
  const result = await pool("read").query<T>(sql, values as unknown[]);
  return result.rows;
}

export async function write<T extends QueryResultRow>(
  sql: string,
  values: readonly unknown[] = [],
): Promise<T[]> {
  const result = await pool("write").query<T>(sql, values as unknown[]);
  return result.rows;
}

/**
 * Several writes that have to succeed or fail together. Money will need this
 * (D7, and an order must never be half made), so it exists from the start.
 */
export async function transaction<T>(run: (client: PoolClient) => Promise<T>): Promise<T> {
  const client = await pool("write").connect();
  try {
    await client.query("begin");
    const result = await run(client);
    await client.query("commit");
    return result;
  } catch (error) {
    await client.query("rollback");
    throw error;
  } finally {
    client.release();
  }
}

/** Closes every connection. For scripts and tests, never for a request. */
export async function close(): Promise<void> {
  await Promise.all([...pools.values()].map((one) => one.end()));
  pools.clear();
}
