import Image from "next/image";
import { formatMoney } from "@/lib/money";
import type { Dish } from "@/data/types";

/** Tapping a dish opens the dish panel, which is build step 5. */
export function DishCard({ dish, eager = false }: { dish: Dish; eager?: boolean }) {
  return (
    <article>
      <div className="relative aspect-4/3 overflow-hidden rounded-2xl bg-cream">
        <Image
          src={dish.image.src}
          alt={dish.image.alt}
          fill
          sizes="(max-width: 768px) 45vw, 240px"
          loading={eager ? "eager" : "lazy"}
          className="object-cover"
        />
      </div>
      <h3 className="pt-2 text-[15px] leading-snug font-semibold">{dish.name}</h3>
      <p className="text-[15px] font-semibold text-brand">{formatMoney(dish.price)}</p>
    </article>
  );
}
