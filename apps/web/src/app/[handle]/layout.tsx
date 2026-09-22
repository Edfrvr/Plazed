import { notFound } from "next/navigation";
import { BusinessCover } from "@/components/business/business-cover";
import { BusinessTabs } from "@/components/business/business-tabs";
import { FavouriteButton } from "@/components/business/favourite-button";
import { ShareButton } from "@/components/business/share-button";
import { OrderDock } from "@/components/cart/order-dock";
import { getBusinessByUsername, getEveryUsername, getMenuDishes } from "@/data/business";
import { isFavourite } from "@/data/favourites";
import { businessLink, usernameFrom } from "@/lib/handle";

// Every live business gets its own prerendered page, read from the database at
// build time (P12). A business that publishes later gets its page built when its
// link is first opened.
export async function generateStaticParams() {
  const usernames = await getEveryUsername();
  return usernames.map((username) => ({ handle: `@${username}` }));
}

export default async function BusinessLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ handle: string }>;
}) {
  const { handle } = await params;
  const username = usernameFrom(handle);
  const business = username ? await getBusinessByUsername(username) : null;
  if (!business) notFound();

  const [added, dishes] = await Promise.all([
    isFavourite(business.username),
    getMenuDishes(business.id),
  ]);

  return (
    <div className="mx-auto min-h-dvh max-w-md pb-[calc(5.5rem+env(safe-area-inset-bottom))] md:max-w-3xl md:py-6">
      <BusinessCover business={business} />
      <div className="flex gap-3 px-4 py-4 md:px-0">
        <FavouriteButton added={added} />
        <ShareButton name={business.name} url={businessLink(business.username)} />
      </div>
      <BusinessTabs handle={`@${business.username}`} />
      <main>{children}</main>
      <OrderDock business={business} dishes={dishes} />
    </div>
  );
}
