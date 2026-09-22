/**
 * The rules for a business `@username`.
 *
 * Businesses only (D17, P10): customers never get one, so there is one
 * namespace and businesses own it. This handle ends up in `plazed.store/@name`,
 * on shopfronts, in WhatsApp messages and in people's memory, so it is the least
 * changeable thing a business picks.
 */
export const USERNAME_MIN = 3;
export const USERNAME_MAX = 30;

/**
 * Lowercase letters, digits and underscores, starting and ending with a letter
 * or digit.
 *
 * Deliberately narrow. No capitals, because `@KofisGrill` and `@kofisgrill`
 * must not be two businesses and storing one case removes the question. No dots,
 * because a name ending in `.jpg` or containing `..` invites trouble in a URL.
 * No hyphens, to keep it away from the look of a domain name. Every business
 * already on Plazed fits this.
 *
 * Written as a plain regular expression literal on purpose: one built from a
 * string has a second layer of escaping to get wrong, which is how `^\d{6}$`
 * silently became `^d{6}$` once already (tasks/lessons.md).
 */
const SHAPE = /^[a-z0-9](?:[a-z0-9_]*[a-z0-9])?$/;

/**
 * Names Plazed needs for itself, or that would mislead.
 *
 * Two kinds. Words that are or could become a path on the site, because
 * `plazed.store/@orders` next to `plazed.store/orders` is a trap. And words that
 * claim to speak for Plazed, since `@support` taking orders would be read as us.
 */
const RESERVED = new Set([
  // Ours, or might be
  "plazed",
  "admin",
  "administrator",
  "api",
  "app",
  "business",
  "businesses",
  "favourites",
  "favorites",
  "feed",
  "help",
  "home",
  "login",
  "logout",
  "me",
  "new",
  "official",
  "order",
  "orders",
  "profile",
  "root",
  "search",
  "settings",
  "signin",
  "signout",
  "signup",
  "static",
  "store",
  "support",
  "system",
  "team",
  "terms",
  "privacy",
  "u",
  "user",
  "users",
  "v1",
  "www",
  // Speaking for Plazed
  "contact",
  "billing",
  "payments",
  "security",
  "legal",
  "press",
  "careers",
  "jobs",
  "mail",
  "email",
  "info",
  "noreply",
]);

export type UsernameProblem = "too-short" | "too-long" | "shape" | "reserved";

/**
 * Cleans up what someone typed before it is judged.
 *
 * Trims, drops a leading `@` because people type the thing they see on the
 * screen, and lowercases. It does not strip anything else: silently removing a
 * space or a capital would hand back a name the business did not ask for.
 */
export function tidyUsername(typed: string): string {
  return typed.trim().replace(/^@+/, "").toLowerCase();
}

/** Null when it is fine, otherwise what is wrong with it. */
export function usernameProblem(typed: string): UsernameProblem | null {
  const name = tidyUsername(typed);
  if (name.length < USERNAME_MIN) return "too-short";
  if (name.length > USERNAME_MAX) return "too-long";
  if (!SHAPE.test(name)) return "shape";
  if (RESERVED.has(name)) return "reserved";
  return null;
}

export function isUsername(typed: string): boolean {
  return usernameProblem(typed) === null;
}

/** Whether a word is one Plazed keeps, for anything that needs to ask. */
export function isReservedUsername(typed: string): boolean {
  return RESERVED.has(tidyUsername(typed));
}
