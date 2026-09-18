import Image from "next/image";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { DeliveryMeta } from "@/components/feed/delivery-meta";
import type { Business } from "@/data/types";

/**
 * The top of a business page. People arrive here two ways: from the Feed, and
 * cold from a shared plazed.store/@name link, so the back control goes Home
 * rather than into browser history.
 */
export function BusinessCover({ business }: { business: Business }) {
  return (
    <div className="relative aspect-4/3 overflow-hidden bg-cream md:aspect-16/6 md:rounded-2xl">
      <Image
        src={business.cover.src}
        alt={business.cover.alt}
        fill
        sizes="(max-width: 768px) 100vw, 1024px"
        priority
        className="object-cover"
      />

      <Link
        href="/"
        aria-label="Back to Plazed"
        className="absolute top-[calc(0.75rem+env(safe-area-inset-top))] left-3 flex size-11 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-sm md:top-3"
      >
        <ChevronLeft aria-hidden className="size-6" />
      </Link>

      <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/85 via-black/45 to-transparent px-4 pt-16 pb-4">
        <h1 className="truncate text-2xl font-bold text-white">{business.name}</h1>
        <p className="mb-1.5 truncate text-sm text-white/85">
          @{business.username} · {business.area}
        </p>
        <DeliveryMeta business={business} />
      </div>
    </div>
  );
}
