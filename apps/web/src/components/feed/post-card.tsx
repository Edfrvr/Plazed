import Image from "next/image";
import Link from "next/link";
import type { Business, Post } from "@/data/types";
import { DeliveryMeta } from "./delivery-meta";

type Props = {
  post: Post;
  business: Business;
  /** Load eagerly: only for the first post on screen. */
  eager?: boolean;
};

export function PostCard({ post, business, eager = false }: Props) {
  return (
    <Link
      href={`/@${business.username}`}
      className="relative block aspect-4/5 overflow-hidden rounded-2xl bg-cream"
    >
      <Image
        src={post.image.src}
        alt={post.image.alt}
        fill
        sizes="(max-width: 768px) 100vw, (max-width: 1280px) 45vw, 340px"
        loading={eager ? "eager" : "lazy"}
        fetchPriority={eager ? "high" : "auto"}
        className="object-cover"
      />
      <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/80 via-black/45 to-transparent px-4 pt-16 pb-4">
        <h2 className="truncate text-xl font-semibold text-white">
          {business.name}
        </h2>
        <p className="mb-1.5 truncate text-sm text-white/85">{post.caption}</p>
        <DeliveryMeta business={business} />
      </div>
    </Link>
  );
}
