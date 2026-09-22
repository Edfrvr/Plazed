import { publishedBusinesses, type Business } from "@plazed/db";
import type { Favourite } from "./types";

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const ago = (ms: number) => new Date(Date.now() - ms).toISOString();

/**
 * Starting favourites, and the last of the data that is not in the database.
 *
 * A favourite belongs to an account, and accounts became real before this did,
 * so making it real is its own piece of work: a `favourites` table, the heart on
 * the business page saving instead of only toggling, and this list going away.
 *
 * Keyed by username rather than by id on purpose. The catalogue's ids became
 * UUIDv7 when it moved to Postgres (P12), and a hand-written `b04` would have
 * silently matched nothing. A username is the one handle that survived.
 */
const STARTING: Favourite[] = [
  { username: "flameandpepper", lastVisitedAt: ago(19 * DAY) },
  { username: "sweetovengh", lastVisitedAt: ago(6 * DAY) },
  { username: "lagoonsidetilapia", lastVisitedAt: ago(2 * DAY) },
  { username: "chopboxlegon", lastVisitedAt: ago(28 * HOUR) },
  { username: "sizzleshawarma", lastVisitedAt: ago(5 * HOUR) },
  { username: "auntieesis", lastVisitedAt: ago(25 * MINUTE) },
];

/** Businesses the customer added, most recently visited first. */
export async function getFavourites(): Promise<Business[]> {
  const businesses = await publishedBusinesses();
  const byUsername = new Map(businesses.map((b) => [b.username.toLowerCase(), b]));

  return [...STARTING]
    .sort((a, b) => Date.parse(b.lastVisitedAt) - Date.parse(a.lastVisitedAt))
    .flatMap((favourite) => {
      const business = byUsername.get(favourite.username.toLowerCase());
      return business ? [business] : [];
    });
}

/** Whether this business is one of them. Reads the same starting list. */
export async function isFavourite(username: string): Promise<boolean> {
  const wanted = username.toLowerCase();
  return STARTING.some((favourite) => favourite.username.toLowerCase() === wanted);
}
