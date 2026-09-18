import Image from "next/image";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { Business } from "@/data/types";
import { DeliveryMeta } from "./delivery-meta";

type Props = {
  title: string;
  businesses: Business[];
};

export function BusinessRail({ title, businesses }: Props) {
  if (businesses.length === 0) return null;

  return (
    <section aria-label={title}>
      <div className="flex items-center justify-between px-4 md:px-0">
        <h2 className="text-xl font-semibold">{title}</h2>
        <Link
          href="/search"
          className="-mr-2 flex min-h-11 items-center px-2 text-[15px] font-medium text-brand"
        >
          All
          <ChevronRight aria-hidden className="size-4" />
        </Link>
      </div>
      <ul className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-4 px-4 pt-2 md:scroll-px-0 md:px-0">
        {businesses.map((business) => (
          <li key={business.id} className="w-[44%] shrink-0 snap-start md:w-44">
            <Link
              href={`/@${business.username}`}
              className="relative block aspect-3/4 overflow-hidden rounded-2xl bg-cream"
            >
              <Image
                src={business.cover.src}
                alt={business.cover.alt}
                fill
                sizes="(max-width: 768px) 44vw, 176px"
                className="object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/80 via-black/40 to-transparent px-3 pt-10 pb-3">
                <h3 className="truncate text-base font-semibold text-white">
                  {business.name}
                </h3>
                <DeliveryMeta business={business} compact />
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
