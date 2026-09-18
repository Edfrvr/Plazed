import { notFound } from "next/navigation";
import { BusinessCover } from "@/components/business/business-cover";
import { BusinessTabs } from "@/components/business/business-tabs";
import { FavouriteButton } from "@/components/business/favourite-button";
import { getBusinessByUsername, getEveryUsername, isFavourite } from "@/data/business";
import { usernameFrom } from "@/lib/handle";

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
    <div className="mx-auto min-h-dvh max-w-md pb-10 md:max-w-3xl md:py-6">
      <BusinessCover business={business} />
      <div className="px-4 py-4 md:px-0">
        <FavouriteButton added={isFavourite(business.id)} />
      </div>
      <BusinessTabs handle={`@${business.username}`} />
      <main>{children}</main>
    </div>
  );
}
