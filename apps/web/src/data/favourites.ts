import { businesses, favourites } from "./seed";
import type { Business } from "./types";

/** Businesses the customer added, most recently visited first. */
export function getFavourites(): Business[] {
  const byId = new Map(businesses.map((b) => [b.id, b]));
  return [...favourites]
    .sort((a, b) => Date.parse(b.lastVisitedAt) - Date.parse(a.lastVisitedAt))
    .flatMap((favourite) => {
      const business = byId.get(favourite.businessId);
      return business ? [business] : [];
    });
}
