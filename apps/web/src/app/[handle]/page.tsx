import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DishCard } from "@/components/business/dish-card";
import { getBusinessByUsername, getMenu } from "@/data/business";
import { usernameFrom } from "@/lib/handle";

type Props = { params: Promise<{ handle: string }> };

async function businessFrom(params: Props["params"]) {
  const { handle } = await params;
  const username = usernameFrom(handle);
  return username ? getBusinessByUsername(username) : undefined;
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

  const sections = getMenu(business.id);

  return (
    <div className="flex flex-col gap-6 py-4">
      {sections.map((section, sectionIndex) => (
        <section key={section.category}>
          <h2 className="px-4 text-xl font-semibold md:px-0">{section.category}</h2>
          <ul className="grid grid-cols-2 gap-x-3 gap-y-4 px-4 pt-3 md:grid-cols-3 md:px-0">
            {section.dishes.map((dish, dishIndex) => (
              <li key={dish.id}>
                <DishCard dish={dish} eager={sectionIndex === 0 && dishIndex < 2} />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
