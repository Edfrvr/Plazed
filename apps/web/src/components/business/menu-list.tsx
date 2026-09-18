"use client";

import { useState } from "react";
import { DishCard } from "./dish-card";
import { DishSheet } from "./dish-sheet";
import type { Business, Dish, MenuSection } from "@/data/types";

export function MenuList({
  business,
  sections,
}: {
  business: Business;
  sections: MenuSection[];
}) {
  const [selected, setSelected] = useState<Dish | null>(null);

  return (
    <>
      <div className="flex flex-col gap-6 py-4">
        {sections.map((section, sectionIndex) => (
          <section key={section.category}>
            <h2 className="px-4 text-xl font-semibold md:px-0">{section.category}</h2>
            <ul className="grid grid-cols-2 gap-x-3 gap-y-4 px-4 pt-3 md:grid-cols-3 md:px-0">
              {section.dishes.map((dish, dishIndex) => (
                <li key={dish.id}>
                  <button
                    type="button"
                    onClick={() => setSelected(dish)}
                    className="w-full text-left"
                  >
                    <DishCard dish={dish} eager={sectionIndex === 0 && dishIndex < 2} />
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <DishSheet business={business} dish={selected} onClose={() => setSelected(null)} />
    </>
  );
}
