import { Loader2 } from "lucide-react";
import { usePosts } from "@/hooks/use-posts";
import { useAuth } from "@/hooks/use-auth";
import { PostCard } from "@/components/PostCard";
import { CreatePostDialog } from "@/components/CreatePostDialog";

export function Explore() {
  const { data: posts, isLoading } = usePosts();
  const { user } = useAuth();

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-display font-bold text-foreground">Explore</h1>
          <p className="text-muted-foreground mt-2 text-lg">Discover the latest artworks from the community.</p>
        </div>
        
        {/* Only artists can post directly from feed usually, or anyone. Assuming anyone. */}
        {user && <CreatePostDialog />}
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : posts?.length === 0 ? (
        <div className="text-center py-20 bg-muted/30 rounded-3xl border border-dashed border-border">
          <h3 className="text-xl font-semibold mb-2">No artworks yet</h3>
          <p className="text-muted-foreground">Be the first to share your creativity!</p>
        </div>
      ) : (
        /* CSS columns approach for Masonry layout */
        <div className="columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6">
          {posts?.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      )}
    </div>
  );
}
