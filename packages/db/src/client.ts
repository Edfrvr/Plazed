import { Pool, type PoolClient, type QueryResultRow } from "pg";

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

function connectionString(kind: Kind): string {
  const url =
    kind === "read"
      ? process.env.DATABASE_URL_READ ?? process.env.DATABASE_URL
      : process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL is not set. Copy .env.example to .env.local.");
  }
  return url;
}

/**
 * The local development database is on this machine and speaks plain Postgres.
 * Anything else is across the internet and must be encrypted, so a refused
 * certificate is a refused connection rather than a quiet downgrade.
 *
 * Supabase's own certificate is not signed by a public authority, so the check
 * is encryption without verifying who is on the other end. That is what their
 * `sslmode=require` means too. Verifying properly means downloading their
 * certificate authority file and shipping it with the app, which is worth doing
 * before real money moves through this.
 */
function ssl(url: string): false | { rejectUnauthorized: boolean } {
  const local = url.includes("127.0.0.1") || url.includes("localhost");
  return local ? false : { rejectUnauthorized: false };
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
