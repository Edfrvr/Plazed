-- Businesses, their posts and their menus (P11, P12).
--
-- Until now every business, dish and post was a hand-typed TypeScript object,
-- which made "create a business" impossible: there was nothing to write to. This
-- is the table the business side is built on.
--
-- Shared by every business whatever it sells, per P11. Nothing food-specific
-- lives here: food's categories and dishes are their own tables below, and a
-- tailor's services would be another pair beside them, never instead of them.

create table businesses (
  id uuid primary key,

  -- Null for the businesses Plazed started with, which nobody signed up for.
  -- A person owns businesses; a business is not a separate login (P11), so this
  -- points at an ordinary account.
  owner_account_id uuid references accounts (id) on delete set null,

  -- Structural, and ours to choose: it decides which setup step follows the
  -- common ones and which body renders on the page. Not what the business calls
  -- itself, which is `category`. Widening this list is one line, and doing it
  -- deliberately is the point.
  kind text not null check (kind in ('food')),

  -- The `@name` in plazed.store/@name. Businesses only (D17), and compared
  -- without case (D8), which the unique index below enforces rather than
  -- trusting every query to remember.
  username text not null,

  name text not null,

  -- What they would call themselves: "Chop bar", "Tailor", "Pharmacy". Drives
  -- search and browsing, never layout (P11).
  category text,

  area text not null,
  description text,

  cover_image text,
  cover_image_alt text,

  -- Delivery is a capability, not a kind of business (P11): a boutique delivers,
  -- a barber does not. Who is responsible for it is still O7 and on hold, so
  -- only the fee a customer sees is here.
  delivers boolean not null default false,
  -- Minor units, like every amount of money in this app (D7).
  delivery_fee_minor integer check (delivery_fee_minor >= 0),
  delivery_min_minutes smallint check (delivery_min_minutes >= 0),
  delivery_max_minutes smallint check (delivery_max_minutes >= 0),

  -- One currency per business: a Ghanaian business prices in cedis. Keeps
  -- currency off every single price row while still being right when Plazed
  -- reaches a second country.
  currency text not null default 'GHS',

  -- Null means a draft. A business fills its page in over days, not in one
  -- sitting, and nothing appears in the Feed until it says it is ready (P11).
  published_at timestamptz,

  -- When they joined Plazed, which is what the "New on Plazed" rail reads.
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint businesses_delivery_window
    check (delivery_min_minutes is null or delivery_max_minutes is null
           or delivery_min_minutes <= delivery_max_minutes)
);

-- One `@name`, whatever case it is typed in. A second business taking
-- "KofisGrill" when "kofisgrill" exists would be two businesses on one link.
create unique index businesses_username_key on businesses (lower(username));

-- The Feed and search only ever want businesses that are live.
create index businesses_published_idx on businesses (published_at) where published_at is not null;

create index businesses_owner_idx on businesses (owner_account_id) where owner_account_id is not null;

create table business_posts (
  id uuid primary key,
  business_id uuid not null references businesses (id) on delete cascade,
  image text not null,
  image_alt text not null,
  caption text not null,
  created_at timestamptz not null default now()
);

-- The Feed is newest first, per business and across all of them.
create index business_posts_business_idx on business_posts (business_id, created_at desc);
create index business_posts_recent_idx on business_posts (created_at desc);

-- Food only (P11). A heading on the menu: "Rice", "Soups and Swallow".
create table menu_categories (
  id uuid primary key,
  business_id uuid not null references businesses (id) on delete cascade,
  name text not null,
  -- The order the business wants them shown in, which it will be able to change.
  position integer not null,
  created_at timestamptz not null default now(),

  -- Lets menu_items point at a category and a business together, so a dish can
  -- never end up under another business's heading. See the composite key below.
  unique (id, business_id)
);

create unique index menu_categories_name_key on menu_categories (business_id, lower(name));

create table menu_items (
  id uuid primary key,

  -- Held as well as the category, because "every dish this business sells" is
  -- needed to price an order and should not have to go through the headings.
  business_id uuid not null references businesses (id) on delete cascade,
  category_id uuid not null,

  name text not null,
  description text,
  -- Minor units (D7). The currency comes from the business.
  price_minor integer not null check (price_minor >= 0),

  image text,
  image_alt text,

  position integer not null,
  -- Sold out today, without deleting it from the menu.
  available boolean not null default true,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  -- The reason business_id can be trusted despite being derivable: the database
  -- checks that the category belongs to the same business, so the two cannot
  -- drift apart no matter what any query does.
  foreign key (category_id, business_id)
    references menu_categories (id, business_id) on delete cascade
);

create index menu_items_business_idx on menu_items (business_id);
create index menu_items_category_idx on menu_items (category_id, position);
