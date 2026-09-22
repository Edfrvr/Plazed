import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getBusinessByUsername, getPostsByBusiness } from "@/data/business";
import { usernameFrom } from "@/lib/handle";

type Props = { params: Promise<{ handle: string }> };

async function businessFrom(params: Props["params"]) {
  const { handle } = await params;
  const username = usernameFrom(handle);
  return username ? await getBusinessByUsername(username) : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const business = await businessFrom(params);
  return business ? { title: `${business.name} posts` } : {};
}

export default async function BusinessPostsPage({ params }: Props) {
  const business = await businessFrom(params);
  if (!business) notFound();

  const posts = await getPostsByBusiness(business.id);

  if (posts.length === 0) {
    return (
      <p className="px-4 py-10 text-center text-sm text-muted">
        {business.name} has not posted yet.
      </p>
    );
  }

  return (
    <ul className="grid grid-cols-3 gap-1 py-4">
      {posts.map((post) => (
        <li key={post.id} className="relative aspect-square overflow-hidden bg-cream">
          <Image
            src={post.image.src}
            alt={post.image.alt}
            fill
            sizes="(max-width: 768px) 33vw, 250px"
            className="object-cover"
          />
        </li>
      ))}
    </ul>
  );
}
