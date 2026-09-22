import { publishedBusinesses, recentPosts, type Business } from "@plazed/db";
import type { FeedItem } from "./types";

const NEW_BUSINESS_DAYS = 30;
const RAIL_SIZE = 6;

function fastestDelivery(businesses: Business[]): Business[] {
  return [...businesses]
    .sort((a, b) => a.deliveryTime.max - b.deliveryTime.max)
    .slice(0, RAIL_SIZE);
}

function newBusinesses(businesses: Business[]): Business[] {
  const cutoff = Date.now() - NEW_BUSINESS_DAYS * 24 * 60 * 60 * 1000;
  return businesses
    .filter((b) => Date.parse(b.joinedAt) >= cutoff)
    .sort((a, b) => Date.parse(b.joinedAt) - Date.parse(a.joinedAt))
    .slice(0, RAIL_SIZE);
}

/**
 * Newest posts first, with business rails placed between them.
 *
 * Two queries rather than one join: the rails need every live business, the
 * posts need only the newest handful, and asking for them separately is what
 * lets the post query stay limited. Ranking by area is P6 and not built.
 */
export async function getFeed(): Promise<FeedItem[]> {
  const [businesses, posts] = await Promise.all([publishedBusinesses(), recentPosts()]);

  const byId = new Map(businesses.map((b) => [b.id, b]));
  const postItems: FeedItem[] = posts.flatMap((post) => {
    const business = byId.get(post.businessId);
    return business ? [{ kind: "post" as const, id: post.id, post, business }] : [];
  });

  const rails: FeedItem[] = [
    {
      kind: "rail",
      id: "fastest",
      title: "Fastest Delivery",
      businesses: fastestDelivery(businesses),
    },
    { kind: "rail", id: "new", title: "New on Plazed", businesses: newBusinesses(businesses) },
  ];

  // Two posts, a rail, three posts, a rail, then the rest. A rail with nothing
  // in it is left out rather than drawn as an empty heading, which is possible
  // now that "New on Plazed" depends on whether anybody joined this month.
  const [fastest, brandNew] = rails;
  return [
    ...postItems.slice(0, 2),
    ...(fastest && fastest.kind === "rail" && fastest.businesses.length > 0 ? [fastest] : []),
    ...postItems.slice(2, 5),
    ...(brandNew && brandNew.kind === "rail" && brandNew.businesses.length > 0 ? [brandNew] : []),
    ...postItems.slice(5),
  ];
}
