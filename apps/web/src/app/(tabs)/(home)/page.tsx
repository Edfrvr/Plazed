import { BusinessRail } from "@/components/feed/business-rail";
import { PostCard } from "@/components/feed/post-card";
import { getFeed } from "@/data/feed";

export default function FeedPage() {
  const items = getFeed();
  const firstPostId = items.find((item) => item.kind === "post")?.id;

  return (
    <div className="flex flex-col gap-6 py-4">
      {items.map((item) =>
        item.kind === "post" ? (
          <div key={item.id} className="px-4">
            <PostCard post={item.post} business={item.business} eager={item.id === firstPostId} />
          </div>
        ) : (
          <BusinessRail key={item.id} title={item.title} businesses={item.businesses} />
        ),
      )}
    </div>
  );
}
