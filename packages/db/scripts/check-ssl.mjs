import pg from "pg";
import { SUPABASE_ROOT_CA_2021, SUPABASE_ROOT_CA_2021_SHA256 } from "../src/ca.ts";

/**
 * Proves the database connection is verified, not merely encrypted.
 *
 * Connecting successfully proves very little on its own: a connection that
 * accepts any certificate also connects successfully, which is exactly the hole
 * this closes. So this runs two connections and needs both answers:
 *
 *   1. With the operating system's own authorities and nothing else, the
 *      connection must be REFUSED. Supabase's root is not publicly trusted, so
 *      if this one succeeds then something in the chain is not what we think it
 *      is, and the check below would be proving nothing.
 *   2. With Supabase's root supplied, the connection must SUCCEED, with the
 *      hostname enforced.
 *
 * Run it after any certificate change, and before taking real money:
 *   npm run check:ssl --workspace @plazed/db
 */
process.stdout.on("error", () => {});
process.stderr.on("error", () => {});

const say = (message = "") => process.stdout.write(`${message}\n`);
const warn = (message) => process.stderr.write(`${message}\n`);

const url = process.env.DATABASE_URL;
if (!url) {
  warn("DATABASE_URL is not set. Run this with --env-file pointing at the Supabase file.");
  process.exit(1);
}

function hostOf(value) {
  try {
    return new URL(value).hostname.toLowerCase();
  } catch {
    const afterCredentials = value.split("@").at(-1) ?? "";
    const beforePath = afterCredentials.split("/").at(0) ?? "";
    return (beforePath.split(":").at(0) ?? "").toLowerCase();
  }
}

const host = hostOf(url);
if (host === "localhost" || host === "127.0.0.1" || host === "::1") {
  say(`${host} is the local database and speaks plain Postgres. Nothing to verify.`);
  process.exit(0);
}

/** The same stripping the client does, so this tests how the app really connects. */
const TLS_PARAMS = ["ssl", "sslmode", "sslrootcert", "sslcert", "sslkey", "sslnegotiation"];
function withoutTlsParams(value) {
  try {
    const parsed = new URL(value);
    for (const name of TLS_PARAMS) parsed.searchParams.delete(name);
    return parsed.toString();
  } catch {
    return value;
  }
}

/** Connects, runs one query, and hands back the certificate the far end used. */
async function attempt(ssl, connectionString = withoutTlsParams(url)) {
  const client = new pg.Client({ connectionString, ssl, connectionTimeoutMillis: 15_000 });
  try {
    await client.connect();
    await client.query("select 1");
    const socket = client.connection?.stream;
    const peer =
      typeof socket?.getPeerCertificate === "function" ? socket.getPeerCertificate(true) : null;
    return { ok: true, peer, protocol: socket?.getProtocol?.() ?? null };
  } catch (error) {
    return { ok: false, message: error.message };
  } finally {
    await client.end().catch(() => {});
  }
}

say(`Host: ${host}`);
say();

say("1. System authorities only, which must be refused");
const withoutCa = await attempt({ rejectUnauthorized: true });
if (withoutCa.ok) {
  warn("   FAILED. This connection was accepted without our certificate.");
  warn("   Supabase's root is not publicly trusted, so this should be impossible.");
  warn("   Do not trust the result below until this is understood.");
  process.exit(1);
}
say(`   Refused, as it should be: ${withoutCa.message}`);
say();

say("2. Supabase's root supplied, which must be accepted");
const withCa = await attempt({ ca: SUPABASE_ROOT_CA_2021, rejectUnauthorized: true });
if (!withCa.ok) {
  warn(`   FAILED: ${withCa.message}`);
  warn("   If the certificate was rotated, fetch the new one, compare it to the live");
  warn("   chain before trusting it, and set DATABASE_CA_CERT to hold the app up.");
  process.exit(1);
}

const peer = withCa.peer;
say(`   Verified. ${withCa.protocol ?? "TLS"}`);
if (peer) {
  say(`   Presented:  ${peer.subject?.CN ?? "unknown"}`);
  say(`   Issued by:  ${peer.issuer?.CN ?? "unknown"}`);
  say(`   Valid to:   ${peer.valid_to ?? "unknown"}`);
}
say(`   Our root:   ${SUPABASE_ROOT_CA_2021_SHA256}`);
say();

/**
 * The bug this guards against: `pg` merges a parsed connection string OVER the
 * options given to it, so a dashboard URL carrying `?sslmode=require` used to
 * replace the whole ssl object, certificate authority and all. Dashboard URLs
 * carry it by default, so this is a copy and paste away at any time.
 */
say("3. A connection string carrying sslmode=require must change nothing");
const bare = withoutTlsParams(url);
const meddled = bare + (bare.includes("?") ? "&" : "?") + "sslmode=require";
const strippedAgain = withoutTlsParams(meddled);

if (strippedAgain.includes("sslmode")) {
  warn("   FAILED. sslmode survived the strip.");
  process.exit(1);
}

const meddledWithoutCa = await attempt({ rejectUnauthorized: true }, strippedAgain);
if (meddledWithoutCa.ok) {
  warn("   FAILED. sslmode=require in the URL bought a way past verification.");
  process.exit(1);
}
const meddledWithCa = await attempt(
  { ca: SUPABASE_ROOT_CA_2021, rejectUnauthorized: true },
  strippedAgain,
);
if (!meddledWithCa.ok) {
  warn(`   FAILED. sslmode=require in the URL broke a good connection: ${meddledWithCa.message}`);
  process.exit(1);
}
say("   Stripped, and both answers above are unchanged.");
say();

say("Encrypted, and the far end is who it claims to be.");
