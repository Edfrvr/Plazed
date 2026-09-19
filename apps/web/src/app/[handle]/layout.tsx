import { notFound } from "next/navigation";
import { BusinessCover } from "@/components/business/business-cover";
import { BusinessTabs } from "@/components/business/business-tabs";
import { FavouriteButton } from "@/components/business/favourite-button";
import { ShareButton } from "@/components/business/share-button";
import { OrderDock } from "@/components/cart/order-dock";
import { getBusinessByUsername, getEveryUsername, getMenuDishes, isFavourite } from "@/data/business";
import { businessLink, usernameFrom } from "@/lib/handle";

export function generateStaticParams() {
  return getEveryUsername().map((username) => ({ handle: `@${username}` }));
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
  const business = username ? getBusinessByUsername(username) : undefined;
  if (!business) notFound();

  return (
    <div className="mx-auto min-h-dvh max-w-md pb-[calc(5.5rem+env(safe-area-inset-bottom))] md:max-w-3xl md:py-6">
      <BusinessCover business={business} />
      <div className="flex gap-3 px-4 py-4 md:px-0">
        <FavouriteButton added={isFavourite(business.id)} />
        <ShareButton name={business.name} url={businessLink(business.username)} />
      </div>
      <BusinessTabs handle={`@${business.username}`} />
      <main>{children}</main>
      <OrderDock business={business} dishes={getMenuDishes(business.id)} />
    </div>
  );
}
