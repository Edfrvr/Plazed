import { dishes } from "./menu";
import { businesses, favourites, posts } from "./seed";
import type { Business, Dish, MenuSection, Post } from "./types";

/** Usernames are compared without case (decision D8). */
export function getBusinessByUsername(username: string): Business | undefined {
  const wanted = username.toLowerCase();
  return businesses.find((b) => b.username.toLowerCase() === wanted);
}

export function getEveryUsername(): string[] {
  return businesses.map((b) => b.username);
}

/** The menu grouped into categories, in the order the dishes are listed. */
export function getMenu(businessId: string): MenuSection[] {
  const sections: MenuSection[] = [];
  const byCategory = new Map<string, Dish[]>();

  for (const dish of dishes) {
    if (dish.businessId !== businessId) continue;
    let group = byCategory.get(dish.category);
    if (!group) {
      group = [];
      byCategory.set(dish.category, group);
      sections.push({ category: dish.category, dishes: group });
    }
    group.push(dish);
  }

  return sections;
}

/** Every dish that business sells, for pricing an order. */
export function getMenuDishes(businessId: string): Dish[] {
  return dishes.filter((dish) => dish.businessId === businessId);
}

/** That business's Feed posts, newest first. */
export function getPostsByBusiness(businessId: string): Post[] {
  return posts
    .filter((post) => post.businessId === businessId)
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
}

export function isFavourite(businessId: string): boolean {
  return favourites.some((f) => f.businessId === businessId);
}
