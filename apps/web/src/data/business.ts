import {
  businessByUsername,
  dishesFor,
  menuFor,
  postsFor,
  publishedUsernames,
  type Business,
  type Dish,
  type MenuSection,
  type Post,
} from "@plazed/db";

/**
 * The catalogue, read from Postgres (P12).
 *
 * These are thin on purpose: the queries live in `@plazed/db` so that nothing in
 * a screen knows where a menu came from, and so the phone app can read the same
 * data without going through Next.js (P2).
 */

/** Usernames are compared without case (D8). */
export function getBusinessByUsername(username: string): Promise<Business | null> {
  return businessByUsername(username);
}

/** Every business that gets its own prerendered page (P12). */
export function getEveryUsername(): Promise<string[]> {
  return publishedUsernames();
}

/** The menu grouped into categories, in the order the business chose. */
export function getMenu(businessId: string): Promise<MenuSection[]> {
  return menuFor(businessId);
}

/** Every dish that business sells, for pricing an order. */
export function getMenuDishes(businessId: string): Promise<Dish[]> {
  return dishesFor(businessId);
}

/** That business's Feed posts, newest first. */
export function getPostsByBusiness(businessId: string): Promise<Post[]> {
  return postsFor(businessId);
}
