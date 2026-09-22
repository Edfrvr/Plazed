import { BusinessRail } from "@/components/feed/business-rail";
import { PostCard } from "@/components/feed/post-card";
import { getFeed } from "@/data/feed";

export default async function FeedPage() {
  const items = await getFeed();
  const firstPostId = items.find((item) => item.kind === "post")?.id;

  return (
    // One column on a phone; a grid of cards from 768px up, with the rails
    // spanning the full row so they stay swipeable strips.
    <div className="flex flex-col gap-6 py-4 md:grid md:grid-cols-2 md:items-start md:gap-5 md:py-6 xl:grid-cols-3">
      {items.map((item) =>
        item.kind === "post" ? (
          <div key={item.id} className="px-4 md:px-0">
            <PostCard post={item.post} business={item.business} eager={item.id === firstPostId} />
          </div>
        ) : (
          <div key={item.id} className="md:col-span-full">
            <BusinessRail title={item.title} businesses={item.businesses} />
          </div>
        ),
      )}
    </div>
  );
}
