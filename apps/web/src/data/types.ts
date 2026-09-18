import type { Money } from "@/lib/money";

export type Image = {
  src: string;
  alt: string;
};

export type Business = {
  id: string;
  username: string;
  name: string;
  area: string;
  cover: Image;
  deliveryFee: Money;
  /** Minutes from order to arrival. */
  deliveryTime: { min: number; max: number };
  joinedAt: string;
};

export type Post = {
  id: string;
  businessId: string;
  image: Image;
  caption: string;
  createdAt: string;
};

/**
 * A business the customer added to Favourites. `lastVisitedAt` is the most
 * recent visit of any kind: an order, adding the business, or opening its page.
 */
export type Favourite = {
  businessId: string;
  lastVisitedAt: string;
};

/**
 * One item on a business's menu. `category` is the heading it sits under;
 * the order dishes appear in `menu.ts` is the order they are shown.
 */
export type Dish = {
  id: string;
  businessId: string;
  category: string;
  name: string;
  description: string;
  price: Money;
  image: Image;
};

/** A menu grouped into its categories, in the order they should be shown. */
export type MenuSection = {
  category: string;
  dishes: Dish[];
};

export type FeedItem =
  | { kind: "post"; id: string; post: Post; business: Business }
  | { kind: "rail"; id: string; title: string; businesses: Business[] };
