import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { appendFile, mkdir, readFile, readdir, stat, unlink } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

/**
 * A copy of the whole database, kept on this machine.
 *
 * Supabase's free plan has no backups at all (P5). Until Plazed is on the paid
 * plan, this is the only thing standing between a bad migration and losing every
 * customer's account and order history.
 *
 * It is honest about what it is: a laptop that has to be switched on. It is not
 * a real backup strategy, it is the cheapest thing better than nothing, and it
 * stops mattering the day Pro is turned on.
 *
 *   npm run backup --workspace @plazed/db
 */
// Run by Windows on a schedule there is no console, and a failed write to stdout
// arrives later as an error event on the stream rather than as something a
// try/catch around the write could ever catch. Unhandled, it kills the process
// before the backup happens, silently, which is the worst way for a backup to
// fail. These two lines are the whole fix.
process.stdout.on("error", () => {});
process.stderr.on("error", () => {});

const here = dirname(fileURLToPath(import.meta.url));
const ENV_FILE = join(here, "..", "..", "..", ".env.supabase.local");

// Kept outside the project folder on purpose. A backup inside the thing it is
// backing up is not a backup, and it must never be near anything git touches.
const FOLDER = join(process.env.USERPROFILE ?? process.env.HOME ?? ".", "PlazedBackups");

const KEEP = 14;

const PG_DUMP = [
  "C:/Program Files/PostgreSQL/18/bin/pg_dump.exe",
  "C:/Program Files/PostgreSQL/17/bin/pg_dump.exe",
  "pg_dump",
].find((path) => path === "pg_dump" || existsSync(path));

// Supabase's own root, as a file, because pg_dump takes a path and not a string.
// The same certificate is embedded in src/ca.ts for the app.
const CA_FILE = join(here, "..", "certs", "supabase-prod-ca-2021.crt");

const TLS_PARAMS = ["ssl", "sslmode", "sslrootcert", "sslcert", "sslkey", "sslnegotiation"];

/**
 * The whole database over the open internet, so it has to be verified and not
 * merely encrypted. libpq defaults `sslmode` to `prefer`, which takes whatever
 * certificate it is handed without checking it, so anything in the path could
 * read every account and order on the way past. `verify-full` with Supabase's
 * root checks the chain and the hostname, and refuses rather than falling back.
 *
 * The two settings go in the environment rather than the connection string. The
 * path to the certificate contains a space, and a query string would encode it
 * as `+`, which libpq does not turn back into a space: it percent-decodes only.
 * That would look like a missing file. Anything in the URL would also override
 * the environment, so the URL's own TLS settings are dropped first.
 */
async function connectionString() {
  const file = await readFile(ENV_FILE, "utf8");
  const line = file.split("\n").find((one) => one.startsWith("DATABASE_URL="));
  const url = line?.slice("DATABASE_URL=".length).trim();
  if (!url) throw new Error(`No DATABASE_URL in ${ENV_FILE}`);

  const parsed = new URL(url);
  for (const name of TLS_PARAMS) parsed.searchParams.delete(name);
  return parsed.toString();
}

/** Verified TLS for pg_dump, or plain Postgres for the database on this machine. */
function tlsEnvironment(url) {
  const local = ["localhost", "127.0.0.1", "::1"].includes(new URL(url).hostname.toLowerCase());
  if (local) return {};
  if (!existsSync(CA_FILE)) throw new Error(`Missing certificate authority file: ${CA_FILE}`);
  return { PGSSLMODE: "verify-full", PGSSLROOTCERT: CA_FILE };
}

function stamp() {
  const now = new Date();
  const pad = (value) => String(value).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}`;
}

/**
 * Says it on screen and writes it to a log. Run on a schedule there is nobody
 * watching the screen, and a backup that has been failing quietly for a month is
 * worse than no backup, because you think you have one.
 */
async function say(message) {
  const line = `${new Date().toISOString()}  ${message}\n`;
  // Run by Windows on a schedule there is no console at all, and writing to a
  // stdout that does not exist takes the whole process down before the backup
  // happens. The log file is the real output; the screen is a convenience.
  try {
    process.stdout.write(`  ${message}\n`);
  } catch {}
  await appendFile(join(FOLDER, "backup.log"), line, "utf8");
}

/** Throws away the oldest once there are more than KEEP, so it cannot fill the disk. */
async function tidy() {
  const files = (await readdir(FOLDER)).filter((name) => name.endsWith(".sql")).sort();
  for (const name of files.slice(0, Math.max(0, files.length - KEEP))) {
    await unlink(join(FOLDER, name));
    await say(`removed old ${name}`);
  }
}

await mkdir(FOLDER, { recursive: true });
const target = join(FOLDER, `plazed-${stamp()}.sql`);

const url = await connectionString();

const result = await new Promise((resolve) => {
  // Piped, never inherited. Run by Windows on a schedule there is no console to
  // inherit, and handing a child invalid handles kills it before it starts.
  const run = spawn(
    PG_DUMP,
    ["--no-owner", "--no-privileges", "--schema=public", "--file", target, url],
    { stdio: ["ignore", "pipe", "pipe"], env: { ...process.env, ...tlsEnvironment(url) } },
  );
  let complaints = "";
  run.stderr.on("data", (chunk) => {
    complaints += chunk;
  });
  run.on("close", (code) => resolve({ code, complaints }));
  run.on("error", (error) => resolve({ code: -1, complaints: error.message }));
});

if (result.code !== 0) {
  await say(`FAILED: pg_dump exited ${result.code}. ${result.complaints.trim()}`);
  process.exit(1);
}

const { size } = await stat(target);
await say(`Saved ${target} (${(size / 1024).toFixed(1)} KB)`);
await tidy();
