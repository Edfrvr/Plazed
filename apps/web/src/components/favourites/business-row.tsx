import Image from "next/image";
import Link from "next/link";
import type { Business } from "@/data/types";
import { DeliveryMeta } from "@/components/feed/delivery-meta";

type Props = {
  business: Business;
  /** The first rows are above the fold, so load their photos straight away. */
  eager?: boolean;
};

export function BusinessRow({ business, eager = false }: Props) {
  return (
    <Link
      href={`/@${business.username}`}
      className="flex min-h-11 items-center gap-3 px-4 py-2 md:px-0"
    >
      <div className="relative size-18 shrink-0 overflow-hidden rounded-2xl bg-cream">
        <Image
          src={business.cover.src}
          alt={business.cover.alt}
          fill
          sizes="72px"
          priority={eager}
          className="object-cover"
        />
      </div>
      <div className="min-w-0">
        <h2 className="truncate text-base font-semibold">{business.name}</h2>
        <p className="truncate text-sm text-muted">@{business.username}</p>
        <DeliveryMeta business={business} tone="surface" />
      </div>
    </Link>
  );
}
