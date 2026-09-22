import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MenuList } from "@/components/business/menu-list";
import { getBusinessByUsername, getMenu } from "@/data/business";
import { usernameFrom } from "@/lib/handle";

type Props = { params: Promise<{ handle: string }> };

async function businessFrom(params: Props["params"]) {
  const { handle } = await params;
  const username = usernameFrom(handle);
  return username ? await getBusinessByUsername(username) : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const business = await businessFrom(params);
  if (!business) return {};
  return {
    title: business.name,
    description: `Order from ${business.name} in ${business.area}. Delivery in ${business.deliveryTime.min}-${business.deliveryTime.max} minutes.`,
  };
}

export default async function BusinessMenuPage({ params }: Props) {
  const business = await businessFrom(params);
  if (!business) notFound();

  const sections = await getMenu(business.id);
  return <MenuList business={business} sections={sections} />;
}
