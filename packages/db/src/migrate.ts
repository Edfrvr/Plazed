import { readFile, readdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { close, read, transaction } from "./client.ts";

/**
 * Applies every `.sql` file in `migrations/` that has not run yet, in name
 * order, each one inside its own transaction so a file that fails leaves
 * nothing behind. Plain SQL on purpose: it runs against any Postgres, which is
 * what keeps the provider a two-way door (P5).
 *
 *   npm run migrate --workspace @plazed/db
 */
const here = dirname(fileURLToPath(import.meta.url));
const folder = join(here, "..", "migrations");

async function main(): Promise<void> {
  await transaction(async (client) => {
    await client.query(
      `create table if not exists schema_migrations (
         name       text primary key,
         applied_at timestamptz not null default now()
       )`,
    );
  });

  const done = new Set(
    (await read<{ name: string }>("select name from schema_migrations")).map((row) => row.name),
  );

  const files = (await readdir(folder)).filter((name) => name.endsWith(".sql")).sort();
  const waiting = files.filter((name) => !done.has(name));

  if (waiting.length === 0) {
    process.stdout.write(`Up to date, ${files.length} migration(s) applied.\n`);
    return;
  }

  for (const name of waiting) {
    const sql = await readFile(join(folder, name), "utf8");
    await transaction(async (client) => {
      await client.query(sql);
      await client.query("insert into schema_migrations (name) values ($1)", [name]);
    });
    process.stdout.write(`Applied ${name}\n`);
  }
}

try {
  await main();
} finally {
  await close();
}
