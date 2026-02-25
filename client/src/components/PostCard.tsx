import { useState } from "react";
import { Heart, MessageCircle, X } from "lucide-react";
import { useLikePost, type PostWithUser } from "@/hooks/use-posts";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export function PostCard({ post }: { post: PostWithUser }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [comment, setComment] = useState("");
  const likeMutation = useLikePost();

  const handleLike = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    likeMutation.mutate(post.id);
  };

  const initials = post.user?.firstName 
    ? `${post.user.firstName[0]}${post.user.lastName?.[0] || ''}`
    : post.user?.email?.[0].toUpperCase() || 'U';

  const CardContent = (
    <div className="group break-inside-avoid mb-6 bg-card rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-500 border border-border/50 hover:border-border cursor-pointer">
      {/* Image Container */}
      <div className="relative w-full overflow-hidden bg-muted">
        <img 
          src={post.imageUrl || "https://images.unsplash.com/photo-1547826039-bfc35e0f1ea8?w=800&q=80"} 
          alt="Artwork" 
          className="w-full h-auto object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
          loading="lazy"
        />
        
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
          
          <button 
            className="p-2 rounded-full hover:bg-muted transition-colors flex items-center gap-1 group/btn text-muted-foreground"
            onClick={(e) => {
              e.stopPropagation();
              setIsExpanded(true);
            }}
          >
            <MessageCircle className="w-5 h-5 group-hover/btn:text-primary transition-colors" />
            <span className="text-xs font-medium">{post.commentsCount}</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <Dialog open={isExpanded} onOpenChange={setIsExpanded}>
      <DialogTrigger asChild>
        {CardContent}
      </DialogTrigger>
      <DialogContent className="max-w-5xl w-[95vw] h-[85vh] p-0 overflow-hidden rounded-3xl border-none bg-card">
        <div className="flex flex-col md:flex-row h-full">
          {/* Left: Image */}
          <div className="flex-1 bg-black flex items-center justify-center overflow-hidden">
            <img 
              src={post.imageUrl} 
              className="max-w-full max-h-full object-contain" 
              alt="Artwork Full"
            />
          </div>

          {/* Right: Comments & Info */}
          <div className="w-full md:w-96 flex flex-col bg-card border-l border-border/50">
            <div className="p-6 border-b border-border/50">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <Avatar>
                    <AvatarImage src={post.user?.profileImageUrl || ""} />
                    <AvatarFallback>{initials}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-bold">{post.user?.firstName || 'User'}</p>
                    <p className="text-xs text-muted-foreground">Artist</p>
                  </div>
                </div>
                <Button variant="ghost" size="icon" onClick={() => setIsExpanded(false)} className="rounded-full">
                  <X className="w-5 h-5" />
                </Button>
              </div>
              <p className="text-sm text-foreground/90 leading-relaxed">{post.content}</p>
            </div>

            <ScrollArea className="flex-1 p-6">
              <div className="space-y-6">
                <div className="text-center py-10 opacity-40">
                  <MessageCircle className="w-10 h-10 mx-auto mb-2" />
                  <p className="text-sm">No comments yet</p>
                </div>
              </div>
            </ScrollArea>

            <div className="p-6 border-t border-border/50 space-y-4 bg-muted/5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <button onClick={() => handleLike()} className="flex items-center gap-1">
                    <Heart className={cn("w-6 h-6", post.hasLiked ? "fill-destructive text-destructive" : "")} />
                    <span className="text-sm font-bold">{post.likesCount}</span>
                  </button>
                  <div className="flex items-center gap-1">
                    <MessageCircle className="w-6 h-6" />
                    <span className="text-sm font-bold">{post.commentsCount}</span>
                  </div>
                </div>
              </div>
              <div className="flex gap-2">
                <Input 
                  placeholder="Add a comment..." 
                  className="rounded-full bg-background border-transparent focus-visible:ring-primary/20"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                />
                <Button 
                  size="sm" 
                  className="rounded-full bg-primary"
                  onClick={() => setComment("")}
                >
                  Post
                </Button>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
