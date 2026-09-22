import type { Metadata } from "next";
import { BusinessRow } from "@/components/favourites/business-row";
import { getFavourites } from "@/data/favourites";

export const metadata: Metadata = { title: "Favourites" };

const EAGER_ROWS = 4;

export default async function FavouritesPage() {
  const businesses = await getFavourites();

  if (businesses.length === 0) {
    return (
      <p className="px-4 py-10 text-center text-sm text-muted">
        Businesses you add to Favourites show up here.
      </p>
    );
  }

  return (
    <ul className="py-2 md:grid md:grid-cols-2 md:gap-x-4 md:py-6">
      {businesses.map((business, index) => (
        <li key={business.id}>
          <BusinessRow business={business} eager={index < EAGER_ROWS} />
        </li>
      ))}
    </ul>
  );
}
