import { businesses, posts } from "./seed";
import type { Business, FeedItem } from "./types";

const NEW_BUSINESS_DAYS = 30;
const RAIL_SIZE = 6;

function fastestDelivery(): Business[] {
  return [...businesses]
    .sort((a, b) => a.deliveryTime.max - b.deliveryTime.max)
    .slice(0, RAIL_SIZE);
}

function newBusinesses(): Business[] {
  const cutoff = Date.now() - NEW_BUSINESS_DAYS * 24 * 60 * 60 * 1000;
  return businesses
    .filter((b) => Date.parse(b.joinedAt) >= cutoff)
    .sort((a, b) => Date.parse(b.joinedAt) - Date.parse(a.joinedAt))
    .slice(0, RAIL_SIZE);
}

/** Newest posts first, with business rails placed between them. */
export function getFeed(): FeedItem[] {
  const byId = new Map(businesses.map((b) => [b.id, b]));
  const postItems: FeedItem[] = [...posts]
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
    .flatMap((post) => {
      const business = byId.get(post.businessId);
      return business ? [{ kind: "post" as const, id: post.id, post, business }] : [];
    });

  const rails: FeedItem[] = [
    { kind: "rail", id: "fastest", title: "Fastest Delivery", businesses: fastestDelivery() },
    { kind: "rail", id: "new", title: "New on Plazed", businesses: newBusinesses() },
  ];

  // Two posts, a rail, three posts, a rail, then the rest.
  return [...postItems.slice(0, 2), rails[0], ...postItems.slice(2, 5), rails[1], ...postItems.slice(5)];
}
