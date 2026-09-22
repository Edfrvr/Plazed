import { isCurrencyCode, type Money } from "@plazed/core";
import { read } from "./client.ts";

/**
 * Reading the catalogue: businesses, their posts and their menus (P12).
 *
 * Everything here returns a business that is **fit to show a customer**: live,
 * with a cover photo and, if it delivers, a fee and a time. A draft or a
 * half-filled business is a different thing with different rules and belongs to
 * the business side, not here. Two honest types beat one type full of maybes.
 */
export type Image = { src: string; alt: string };

export type BusinessKind = "food";

export type Business = {
  id: string;
  kind: BusinessKind;
  username: string;
  name: string;
  /** What the business calls itself, for search. Never decides layout (P11). */
  category: string | null;
  area: string;
  description: string | null;
  cover: Image;
  deliveryFee: Money;
  /** Minutes from order to arrival. */
  deliveryTime: { min: number; max: number };
  /** When they joined Plazed, which is what "New on Plazed" reads. */
  joinedAt: string;
};

export type Post = {
  id: string;
  businessId: string;
  image: Image;
  caption: string;
  createdAt: string;
};

export type Dish = {
  id: string;
  businessId: string;
  category: string;
  name: string;
  description: string;
  price: Money;
  image: Image;
};

/** A menu grouped into its categories, in the order the business chose. */
export type MenuSection = {
  category: string;
  dishes: Dish[];
};

type BusinessRow = {
  id: string;
  kind: string;
  username: string;
  name: string;
  category: string | null;
  area: string;
  description: string | null;
  cover_image: string | null;
  cover_image_alt: string | null;
  delivers: boolean;
  delivery_fee_minor: number | null;
  delivery_min_minutes: number | null;
  delivery_max_minutes: number | null;
  currency: string;
  created_at: Date;
};

/**
 * Everything a card needs, or nothing at all.
 *
 * A published business missing a cover photo or a delivery fee cannot be drawn,
 * and half a card is worse than no card. Publishing has to refuse a business
 * that would land here, which is a rule for the business side to enforce; until
 * it exists, a row like that is skipped and said out loud rather than crashing a
 * page or rendering a gap.
 */
function toBusiness(row: BusinessRow): Business | null {
  const missing: string[] = [];
  if (!row.cover_image) missing.push("cover photo");
  if (row.delivery_fee_minor === null) missing.push("delivery fee");
  if (row.delivery_min_minutes === null || row.delivery_max_minutes === null) {
    missing.push("delivery time");
  }
  if (!isCurrencyCode(row.currency)) missing.push(`a currency we handle (got ${row.currency})`);
  if (row.kind !== "food") missing.push(`a kind we can draw (got ${row.kind})`);

  if (missing.length > 0) {
    process.stderr.write(
      `Business @${row.username} is published but cannot be shown: no ${missing.join(", no ")}.\n`,
    );
    return null;
  }

  return {
    id: row.id,
    kind: "food",
    username: row.username,
    name: row.name,
    category: row.category,
    area: row.area,
    description: row.description,
    cover: { src: row.cover_image as string, alt: row.cover_image_alt ?? "" },
    deliveryFee: {
      amount: row.delivery_fee_minor as number,
      currency: row.currency as Money["currency"],
    },
    deliveryTime: {
      min: row.delivery_min_minutes as number,
      max: row.delivery_max_minutes as number,
    },
    joinedAt: row.created_at.toISOString(),
  };
}

const BUSINESS_COLUMNS = `id, kind, username, name, category, area, description,
  cover_image, cover_image_alt, delivers, delivery_fee_minor,
  delivery_min_minutes, delivery_max_minutes, currency, created_at`;

/** Every live business, newest joiner first. */
export async function publishedBusinesses(): Promise<Business[]> {
  const rows = await read<BusinessRow>(
    `select ${BUSINESS_COLUMNS} from businesses
     where published_at is not null
     order by created_at desc`,
  );
  return rows.map(toBusiness).filter((one): one is Business => one !== null);
}

/** Usernames are compared without case (D8), which the index enforces. */
export async function businessByUsername(username: string): Promise<Business | null> {
  const rows = await read<BusinessRow>(
    `select ${BUSINESS_COLUMNS} from businesses
     where lower(username) = lower($1) and published_at is not null`,
    [username],
  );
  const row = rows[0];
  return row ? toBusiness(row) : null;
}

/** For prerendering a page per business (P12). */
export async function publishedUsernames(): Promise<string[]> {
  const rows = await read<{ username: string }>(
    "select username from businesses where published_at is not null order by username",
  );
  return rows.map((row) => row.username);
}

type DishRow = {
  id: string;
  business_id: string;
  category: string;
  name: string;
  description: string | null;
  price_minor: number;
  currency: string;
  image: string | null;
  image_alt: string | null;
};

function toDish(row: DishRow): Dish {
  return {
    id: row.id,
    businessId: row.business_id,
    category: row.category,
    name: row.name,
    description: row.description ?? "",
    price: {
      amount: row.price_minor,
      currency: isCurrencyCode(row.currency) ? row.currency : "GHS",
    },
    image: { src: row.image ?? "", alt: row.image_alt ?? "" },
  };
}

const DISH_QUERY = `select i.id, i.business_id, c.name as category, i.name,
    i.description, i.price_minor, b.currency, i.image, i.image_alt
  from menu_items i
  join menu_categories c on c.id = i.category_id
  join businesses b on b.id = i.business_id
  where i.business_id = $1 and i.available
  order by c.position, i.position`;

/** The menu grouped into its headings, in the order the business chose. */
export async function menuFor(businessId: string): Promise<MenuSection[]> {
  const rows = await read<DishRow>(DISH_QUERY, [businessId]);

  const sections: MenuSection[] = [];
  const byCategory = new Map<string, Dish[]>();
  for (const row of rows) {
    const dish = toDish(row);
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

/** Every dish a business sells, flat, for pricing an order. */
export async function dishesFor(businessId: string): Promise<Dish[]> {
  const rows = await read<DishRow>(DISH_QUERY, [businessId]);
  return rows.map(toDish);
}

type PostRow = {
  id: string;
  business_id: string;
  image: string;
  image_alt: string;
  caption: string;
  created_at: Date;
};

function toPost(row: PostRow): Post {
  return {
    id: row.id,
    businessId: row.business_id,
    image: { src: row.image, alt: row.image_alt },
    caption: row.caption,
    createdAt: row.created_at.toISOString(),
  };
}

/** One business's posts, newest first. */
export async function postsFor(businessId: string): Promise<Post[]> {
  const rows = await read<PostRow>(
    `select id, business_id, image, image_alt, caption, created_at
     from business_posts where business_id = $1 order by created_at desc`,
    [businessId],
  );
  return rows.map(toPost);
}

/**
 * Posts from every live business, newest first, for the Feed.
 *
 * Limited because a feed that reads every post ever written stops working the
 * day Plazed has real businesses in it. Ranking by area is P6 and not built; for
 * now newest wins, which is what the screen already did.
 */
export async function recentPosts(limit = 50): Promise<Post[]> {
  const rows = await read<PostRow>(
    `select p.id, p.business_id, p.image, p.image_alt, p.caption, p.created_at
     from business_posts p
     join businesses b on b.id = p.business_id
     where b.published_at is not null
     order by p.created_at desc
     limit $1`,
    [limit],
  );
  return rows.map(toPost);
}
