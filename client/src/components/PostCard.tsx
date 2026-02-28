import { useState } from "react";
import { Heart, MessageCircle, X, Send, Loader2 } from "lucide-react";
import { useLikePost, type PostWithUser } from "@/hooks/use-posts";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { Dialog, DialogContent, DialogTrigger, DialogTitle } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { format } from "date-fns";
import { Link } from "wouter";
import { useLanguage } from "@/lib/i18n";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuthPrompt } from "@/contexts/auth-prompt";
import { useAuth } from "@/hooks/use-auth";

export function PostCard({ post }: { post: PostWithUser }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [imageLoaded, setImageLoaded] = useState(false);
  const likeMutation = useLikePost();
  const queryClient = useQueryClient();
  const { t } = useLanguage();
  const { requireAuth } = useAuthPrompt();
  const { isAuthenticated } = useAuth();

  const handleLike = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (!requireAuth()) return;
    likeMutation.mutate(post.id);
  };

  const handleOpenPost = () => {
    setIsExpanded(true);
  };

  const initials = post.user?.firstName
    ? `${post.user.firstName[0]}${post.user.lastName?.[0] || ''}`
    : post.user?.email?.[0].toUpperCase() || 'U';

  const { data: comments, isLoading: isLoadingComments } = useQuery({
    queryKey: [buildUrl(api.posts.comments.path, { id: post.id })],
    enabled: isExpanded,
  });

  const addCommentMutation = useMutation({
    mutationFn: async (content: string) => {
      const res = await fetch(buildUrl(api.posts.addComment.path, { id: post.id }), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content }),
      });
      if (!res.ok) throw new Error("Failed to post comment");
      return res.json();
    },
    onSuccess: () => {
      setCommentText("");
      queryClient.invalidateQueries({ queryKey: [buildUrl(api.posts.comments.path, { id: post.id })] });
      queryClient.invalidateQueries({ queryKey: ['/api/posts'] });
    },
  });

  const handlePostComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!requireAuth()) return;
    if (commentText.trim() && !addCommentMutation.isPending) {
      addCommentMutation.mutate(commentText);
    }
  };

  const CardContent = (
    <div
      className="group break-inside-avoid mb-6 bg-card rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-500 border border-border/50 hover:border-border cursor-pointer flex flex-col"
      onClick={handleOpenPost}
    >
      <div className="relative w-full overflow-hidden bg-muted aspect-auto">
        {!imageLoaded && (
          <Skeleton className="absolute inset-0 w-full h-full rounded-none" style={{ aspectRatio: '4/5' }} />
        )}
        <img
          src={post.imageUrl || "https://images.unsplash.com/photo-1547826039-bfc35e0f1ea8?w=800&q=80"}
          alt="Artwork"
          className={cn(
            "w-full h-auto object-cover group-hover:scale-105 transition-all duration-700 ease-out",
            imageLoaded ? "opacity-100" : "opacity-0"
          )}
          loading="lazy"
          onLoad={() => setImageLoaded(true)}
        />
        <div className="absolute bottom-0 inset-x-0 p-4 bg-gradient-to-t from-black/60 via-black/20 to-transparent opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-300">
          <p className="text-white font-display font-medium line-clamp-1">{post.content}</p>
        </div>
      </div>

      <div className="p-4 flex items-center justify-between bg-card">
        <div className="flex items-center gap-3">
          <Avatar className="w-8 h-8">
            <AvatarImage src={post.user?.profileImageUrl || ""} />
            <AvatarFallback>{initials}</AvatarFallback>
          </Avatar>
          <div>
            <p className="font-medium text-xs leading-none">
              {post.user?.firstName || post.user?.email?.split('@')[0]}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={(e) => { e.stopPropagation(); handleLike(e); }}
            className="p-1.5 hover:bg-muted rounded-full transition-colors flex items-center gap-1 group"
            data-testid={`button-like-${post.id}`}
          >
            <Heart className={cn("w-4 h-4 transition-all group-active:scale-125", post.hasLiked ? "fill-red-500 text-red-500" : "text-muted-foreground")} />
            <span className={cn("text-[10px] font-bold", post.hasLiked ? "text-red-500" : "")}>{post.likesCount}</span>
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); handleOpenPost(); }}
            className="p-1.5 hover:bg-muted rounded-full transition-colors flex items-center gap-1 text-muted-foreground"
            data-testid={`button-comment-${post.id}`}
          >
            <MessageCircle className="w-4 h-4" />
            <span className="text-[10px] font-bold">{post.commentsCount}</span>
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
      <DialogContent hideClose className="max-w-6xl w-[95vw] h-[90vh] md:h-[80vh] p-0 overflow-hidden rounded-[2rem] border-none shadow-2xl">
        <DialogTitle className="sr-only">{t('professionalArtist')} {post.user?.firstName}</DialogTitle>
        <div className="flex flex-col md:flex-row h-full overflow-hidden">

          <div className="h-[36%] shrink-0 md:h-auto md:flex-1 bg-neutral-900 flex items-center justify-center overflow-hidden">
            <img
              src={post.imageUrl}
              className="max-w-full max-h-full object-contain"
              alt="Full view"
            />
          </div>

          <div className="flex-1 md:flex-none md:w-[400px] flex flex-col min-h-0 bg-card border-t md:border-t-0 md:border-l border-border/50 overflow-hidden">

            <div className="shrink-0 px-5 pt-5 pb-4 border-b border-border/50">
              <div className="flex items-center justify-between mb-3">
                <Link href={`/profile?userId=${post.user?.id}`} className="flex items-center gap-3 hover:opacity-80 transition-opacity" onClick={() => setIsExpanded(false)}>
                  <Avatar className="w-9 h-9 ring-2 ring-primary/10">
                    <AvatarImage src={post.user?.profileImageUrl || ""} />
                    <AvatarFallback>{initials}</AvatarFallback>
                  </Avatar>
                  <div>
                    <h3 className="font-bold text-sm leading-none">{post.user?.firstName || t('artist')}</h3>
                    <p className="text-[10px] text-muted-foreground mt-0.5">{t('professionalArtist')}</p>
                  </div>
                </Link>
                <Button variant="ghost" size="icon" onClick={() => setIsExpanded(false)} className="rounded-full h-8 w-8 shrink-0" data-testid="button-close-dialog">
                  <X className="w-4 h-4" />
                </Button>
              </div>

              {post.content && (
                <p className="text-xs text-foreground/75 leading-relaxed mb-3 line-clamp-2">{post.content}</p>
              )}

              <div className="flex items-center gap-5">
                <button onClick={() => handleLike()} className="flex items-center gap-1.5 group">
                  <Heart className={cn("w-4 h-4 transition-all group-active:scale-125", post.hasLiked ? "fill-red-500 text-red-500" : "text-muted-foreground")} />
                  <span className={cn("text-xs font-bold tabular-nums", post.hasLiked ? "text-red-500" : "text-muted-foreground")}>{post.likesCount}</span>
                </button>
                <div className="flex items-center gap-1.5 text-muted-foreground">
                  <MessageCircle className="w-4 h-4" />
                  <span className="text-xs font-bold tabular-nums">{post.commentsCount}</span>
                </div>
              </div>
            </div>

            <ScrollArea className="flex-1 min-h-0">
              <div className="px-5 py-4 space-y-4">
                <p className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground">
                  {t('comments')}{post.commentsCount > 0 ? ` (${post.commentsCount})` : ''}
                </p>

                {isLoadingComments ? (
                  <div className="flex justify-center py-8"><Loader2 className="w-5 h-5 animate-spin opacity-20" /></div>
                ) : !comments || comments.length === 0 ? (
                  <div className="text-center py-8 opacity-30">
                    <MessageCircle className="w-7 h-7 mx-auto mb-2" />
                    <p className="text-xs italic">{t('noCommentsYet')}</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {comments.map((c: any) => (
                      <div key={c.id} className="flex gap-2.5 animate-in slide-in-from-bottom-2">
                        <Avatar className="w-7 h-7 shrink-0">
                          <AvatarImage src={c.user?.profileImageUrl || ""} />
                          <AvatarFallback>U</AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <div className="bg-muted/50 px-3 py-2.5 rounded-2xl rounded-tl-none">
                            <p className="text-[11px] font-bold mb-0.5">{c.user?.firstName || 'User'}</p>
                            <p className="text-xs leading-normal break-words">{c.content}</p>
                          </div>
                          <p className="text-[9px] text-muted-foreground mt-1 ml-1">{c.createdAt ? format(new Date(c.createdAt), 'MMM d') : ''}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </ScrollArea>

            <div className="shrink-0 px-5 py-4 border-t border-border/50 bg-muted/5">
              <form className="flex gap-2" onSubmit={handlePostComment}>
                <Input
                  placeholder={isAuthenticated ? t('shareYourThoughts') : (t('continueWithReplit'))}
                  className="rounded-full bg-background border-transparent focus-visible:ring-primary/20 h-9 text-xs"
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  onFocus={() => { if (!isAuthenticated) requireAuth(); }}
                  readOnly={!isAuthenticated}
                />
                <Button
                  type="submit"
                  size="icon"
                  className="rounded-full shrink-0 bg-primary h-9 w-9 shadow-lg shadow-primary/10"
                  disabled={addCommentMutation.isPending || !commentText.trim() || !isAuthenticated}
                >
                  {addCommentMutation.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                </Button>
              </form>
            </div>
          </div>

        </div>
      </DialogContent>
    </Dialog>
  );
}
