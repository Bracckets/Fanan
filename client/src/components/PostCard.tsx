import { Heart, MessageCircle } from "lucide-react";
import { useLikePost, type PostWithUser } from "@/hooks/use-posts";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

export function PostCard({ post }: { post: PostWithUser }) {
  const likeMutation = useLikePost();

  const handleLike = () => {
    likeMutation.mutate(post.id);
  };

  const initials = post.user?.firstName 
    ? `${post.user.firstName[0]}${post.user.lastName?.[0] || ''}`
    : post.user?.email?.[0].toUpperCase() || 'U';

  return (
    <div className="group break-inside-avoid mb-6 bg-card rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-500 border border-border/50 hover:border-border">
      {/* Image Container */}
      <div className="relative w-full overflow-hidden bg-muted">
        {/* Unsplash beautiful art images */}
        <img 
          src={post.imageUrl || "https://images.unsplash.com/photo-1547826039-bfc35e0f1ea8?w=800&q=80"} 
          alt="Artwork" 
          className="w-full h-auto object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
          loading="lazy"
        />
        
        {/* Glassmorphism overlay on hover for desktop, permanent for mobile */}
        <div className="absolute bottom-0 inset-x-0 p-4 bg-gradient-to-t from-black/60 via-black/20 to-transparent opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-300 flex justify-between items-end">
          <div className="text-white">
            <p className="font-display font-medium line-clamp-1">{post.content}</p>
          </div>
        </div>
      </div>

      {/* Info Section */}
      <div className="p-4 flex items-center justify-between bg-card relative z-10">
        <div className="flex items-center gap-3">
          <Avatar className="w-10 h-10 border-2 border-background shadow-sm">
            <AvatarImage src={post.user?.profileImageUrl || ""} />
            <AvatarFallback className="bg-primary/10 text-primary font-medium">{initials}</AvatarFallback>
          </Avatar>
          <div>
            <p className="font-medium text-sm leading-none text-foreground">
              {post.user?.firstName ? `${post.user.firstName} ${post.user.lastName || ''}` : post.user?.email?.split('@')[0]}
            </p>
            {post.user?.isArtist && (
              <p className="text-xs text-muted-foreground mt-1">Artist</p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button 
            onClick={handleLike}
            disabled={likeMutation.isPending}
            className="p-2 rounded-full hover:bg-muted transition-colors flex items-center gap-1 group/btn"
          >
            <Heart 
              className={cn(
                "w-5 h-5 transition-all duration-300",
                post.hasLiked 
                  ? "fill-destructive text-destructive scale-110" 
                  : "text-muted-foreground group-hover/btn:text-destructive"
              )} 
            />
            <span className={cn(
              "text-xs font-medium",
              post.hasLiked ? "text-destructive" : "text-muted-foreground"
            )}>
              {post.likesCount}
            </span>
          </button>
          
          <button className="p-2 rounded-full hover:bg-muted transition-colors flex items-center gap-1 group/btn text-muted-foreground">
            <MessageCircle className="w-5 h-5 group-hover/btn:text-primary transition-colors" />
            <span className="text-xs font-medium">{post.commentsCount}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
