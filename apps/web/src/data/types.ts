/**
 * The shapes the screens draw.
 *
 * They come from `@plazed/db` now rather than being declared here, because the
 * catalogue lives in Postgres (P12) and the phone app will read the same shapes
 * (P9). Re-exported so no component had to change when the data moved.
 */
export type {
  Business,
  BusinessKind,
  Dish,
  Image,
  MenuSection,
  Post,
} from "@plazed/db";

import type { Business, Post } from "@plazed/db";

/**
 * A business the customer added to Favourites. `lastVisitedAt` is the most
 * recent visit of any kind: an order, adding the business, or opening its page.
 *
 * Still keyed by username rather than id: favourites are not in the database
 * yet, and a username survives the ids changing (P12) while a hand-written id
 * does not.
 */
export type Favourite = {
  username: string;
  lastVisitedAt: string;
};

export type FeedItem =
  | { kind: "post"; id: string; post: Post; business: Business }
  | { kind: "rail"; id: string; title: string; businesses: Business[] };
