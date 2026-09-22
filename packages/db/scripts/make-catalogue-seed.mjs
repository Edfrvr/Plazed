import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { newId } from "@plazed/core";

/**
 * Turns the starting catalogue that used to live in TypeScript into one SQL
 * migration, once.
 *
 * Run by hand, and its output is committed: after this the TypeScript files are
 * deleted, so the SQL is the record of where the starting data came from. The
 * generator stays in the repo so it is obvious that nobody typed 66 dishes into
 * a migration by hand.
 *
 * Ids become UUIDv7 (P3), so `b01` and `d101` are gone. Usernames do not change,
 * which is what matters: no shared link breaks.
 *
 *   node packages/db/scripts/make-catalogue-seed.mjs
 */
const here = dirname(fileURLToPath(import.meta.url));
const web = join(here, "..", "..", "..", "apps", "web", "src", "data");

// Both files import only types, which Node erases, so they load as plain data.
// pathToFileURL because a Windows path is not a URL scheme Node will import.
const { businesses, posts } = await import(pathToFileURL(join(web, "seed.ts")).href);
const { dishes } = await import(pathToFileURL(join(web, "menu.ts")).href);

/** A Postgres string literal, or NULL. Apostrophes in "Auntie Esi's" matter. */
function sql(value) {
  if (value === null || value === undefined) return "NULL";
  return `'${String(value).replace(/'/g, "''")}'`;
}

/**
 * A date as an age rather than a moment.
 *
 * The starting data was written so it always reads as recent: dates were
 * relative to now, which is why the Feed never looked abandoned and the "New on
 * Plazed" rail always had something in it. Baking the moment I happened to run
 * this generator would freeze that, so the age is kept and the database works
 * out the date when it is seeded.
 */
function age(iso) {
  const ms = Math.max(0, Date.now() - Date.parse(iso));
  const minutes = Math.round(ms / 60_000);
  return `now() - interval '${minutes} minutes'`;
}

const lines = [];
const say = (line = "") => lines.push(line);

say("-- The catalogue Plazed started with (P12).");
say("--");
say("-- Generated once by packages/db/scripts/make-catalogue-seed.mjs from the");
say("-- TypeScript files that used to hold it, which are deleted in the same");
say("-- change. Business names and dishes are invented but realistic; photos are");
say("-- free Unsplash ones already in apps/web/public/media.");
say("--");
say("-- Ids are UUIDv7 (P3). Usernames are unchanged, so no link breaks.");
say("-- Nobody owns these: owner_account_id is null because no person signed up");
say("-- for them. `category` is left null rather than invented.");
say("");

const businessId = new Map();
for (const business of businesses) businessId.set(business.id, newId());

say("insert into businesses (");
say("  id, owner_account_id, kind, username, name, category, area,");
say("  cover_image, cover_image_alt, delivers, delivery_fee_minor,");
say("  delivery_min_minutes, delivery_max_minutes, currency, published_at,");
say("  created_at, updated_at");
say(") values");
say(
  businesses
    .map((b) => {
      const joined = age(b.joinedAt);
      return (
        `  (${sql(businessId.get(b.id))}, NULL, 'food', ${sql(b.username)}, ${sql(b.name)}, NULL, ${sql(b.area)},\n` +
        `   ${sql(b.cover.src)}, ${sql(b.cover.alt)}, true, ${b.deliveryFee.amount},\n` +
        `   ${b.deliveryTime.min}, ${b.deliveryTime.max}, ${sql(b.deliveryFee.currency)}, ${joined},\n` +
        `   ${joined}, ${joined})`
      );
    })
    .join(",\n"),
);
say(";");
say("");

say("insert into business_posts (id, business_id, image, image_alt, caption, created_at) values");
say(
  posts
    .map(
      (p) =>
        `  (${sql(newId())}, ${sql(businessId.get(p.businessId))}, ${sql(p.image.src)}, ${sql(p.image.alt)}, ${sql(p.caption)}, ${age(p.createdAt)})`,
    )
    .join(",\n"),
);
say(";");
say("");

/**
 * Categories come from the order the dishes are listed in, which is the order
 * the menu has always been shown in. Keeping that order is why `position`
 * exists: a set of rows has no order of its own.
 */
const categoryId = new Map();
const categoryRows = [];
const positionInCategory = new Map();
const itemRows = [];

for (const dish of dishes) {
  const owner = businessId.get(dish.businessId);
  const key = `${dish.businessId}::${dish.category}`;
  if (!categoryId.has(key)) {
    const id = newId();
    categoryId.set(key, id);
    const nextPosition = categoryRows.filter((row) => row.business === owner).length;
    categoryRows.push({ id, business: owner, name: dish.category, position: nextPosition });
  }
  const category = categoryId.get(key);
  const position = positionInCategory.get(category) ?? 0;
  positionInCategory.set(category, position + 1);
  itemRows.push({ dish, category, business: owner, position });
}

say("insert into menu_categories (id, business_id, name, position) values");
say(
  categoryRows
    .map((row) => `  (${sql(row.id)}, ${sql(row.business)}, ${sql(row.name)}, ${row.position})`)
    .join(",\n"),
);
say(";");
say("");

say("insert into menu_items (");
say("  id, business_id, category_id, name, description, price_minor,");
say("  image, image_alt, position, available");
say(") values");
say(
  itemRows
    .map(
      ({ dish, category, business, position }) =>
        `  (${sql(newId())}, ${sql(business)}, ${sql(category)}, ${sql(dish.name)}, ${sql(dish.description)}, ${dish.price.amount},\n` +
        `   ${sql(dish.image.src)}, ${sql(dish.image.alt)}, ${position}, true)`,
    )
    .join(",\n"),
);
say(";");

const out = join(here, "..", "migrations", "0004_catalogue.sql");
writeFileSync(out, `${lines.join("\n")}\n`, "utf8");
process.stdout.write(
  `Wrote ${out}\n  ${businesses.length} businesses, ${posts.length} posts, ` +
    `${categoryRows.length} categories, ${itemRows.length} dishes\n`,
);
