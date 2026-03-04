import { useState, useEffect, useCallback, useRef } from "react";
import { Heart, MessageCircle, X, Send, Loader2, ChevronLeft, ChevronRight, CornerDownRight } from "lucide-react";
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

// ─── Image Grid ──────────────────────────────────────────────────────────────

function ImageGrid({
  images,
}: {
  images: string[];
}) {
  const count = images.length;

  if (count === 0) return null;

  if (count === 1) {
    return (
      <div className="relative w-full overflow-hidden bg-muted" style={{ aspectRatio: "16/9" }}>
        <img
          src={images[0]}
          alt="Artwork"
          className="w-full h-full object-cover group-hover:scale-105 transition-all duration-700 ease-out cursor-pointer"
          loading="lazy"
        />
      </div>
    );
  }

  if (count === 2) {
    return (
      <div className="flex w-full overflow-hidden bg-muted gap-0.5" style={{ aspectRatio: "16/9" }}>
        {images.map((src, i) => (
          <div key={i} className="flex-1 overflow-hidden relative">
            <img
              src={src}
              alt={`Artwork ${i + 1}`}
              className="w-full h-full object-cover cursor-pointer"
              loading="lazy"
            />
          </div>
        ))}
      </div>
    );
  }

  if (count === 3) {
    return (
      <div className="grid w-full overflow-hidden bg-muted gap-0.5" style={{ gridTemplateColumns: "1fr 1fr", gridTemplateRows: "1fr 1fr", aspectRatio: "16/9" }}>
        <div className="overflow-hidden" style={{ gridRow: "1 / 3" }}>
          <img
            src={images[0]}
            alt="Artwork 1"
            className="w-full h-full object-cover cursor-pointer"
            loading="lazy"
          />
        </div>
        {images.slice(1).map((src, i) => (
          <div key={i + 1} className="overflow-hidden">
            <img
              src={src}
              alt={`Artwork ${i + 2}`}
              className="w-full h-full object-cover cursor-pointer"
              loading="lazy"
            />
          </div>
        ))}
      </div>
    );
  }

  // 4 images: 2×2 grid
  return (
    <div className="grid w-full overflow-hidden bg-muted gap-0.5" style={{ gridTemplateColumns: "1fr 1fr", gridTemplateRows: "1fr 1fr", aspectRatio: "1/1" }}>
      {images.slice(0, 4).map((src, i) => (
        <div key={i} className="overflow-hidden">
          <img
            src={src}
            alt={`Artwork ${i + 1}`}
            className="w-full h-full object-cover cursor-pointer"
            loading="lazy"
          />
        </div>
      ))}
    </div>
  );
}

// ─── Lightbox ────────────────────────────────────────────────────────────────

function Lightbox({
  images,
  initialIndex,
  onClose,
}: {
  images: string[];
  initialIndex: number;
  onClose: () => void;
}) {
  const [current, setCurrent] = useState(initialIndex);
  const [fading, setFading] = useState(false);
  const { isRtl } = useLanguage();

  const navigate = useCallback(
    (dir: -1 | 1) => {
      setFading(true);
      setTimeout(() => {
        setCurrent((c) => (c + dir + images.length) % images.length);
        setFading(false);
      }, 150);
    },
    [images.length]
  );

  // In RTL, physical left/right arrows are visually flipped
  const rtl = (dir: -1 | 1): -1 | 1 => (isRtl ? (-dir as -1 | 1) : dir);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") navigate(rtl(-1));
      if (e.key === "ArrowRight") navigate(rtl(1));
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose, navigate, isRtl]);

  // Touch swipe — in RTL, swipe direction is also flipped
  let touchStartX = 0;
  const handleTouchStart = (e: React.TouchEvent) => { touchStartX = e.touches[0].clientX; };
  const handleTouchEnd = (e: React.TouchEvent) => {
    const delta = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(delta) > 50) navigate(rtl(delta > 0 ? 1 : -1));
  };

  return (
    <div
      className="fixed inset-0 z-[100] bg-black/95 flex items-center justify-center"
      onClick={onClose}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Counter */}
      {images.length > 1 && (
        <div
          className="absolute top-4 left-1/2 -translate-x-1/2 bg-black/60 text-white text-xs font-bold px-3 py-1 rounded-full z-10 select-none"
          onClick={(e) => e.stopPropagation()}
        >
          {current + 1} / {images.length}
        </div>
      )}

      {/* Close */}
      <button
        className="absolute top-4 right-4 bg-white/10 hover:bg-white/20 text-white rounded-full p-2 z-10 transition-colors"
        onClick={(e) => { e.stopPropagation(); onClose(); }}
        data-testid="button-lightbox-close"
      >
        <X className="w-5 h-5" />
      </button>

      {/* Prev (visually left — goes to previous in LTR, next in RTL) */}
      {images.length > 1 && (
        <button
          className="absolute left-3 top-1/2 -translate-y-1/2 bg-white/10 hover:bg-white/20 text-white rounded-full p-2 z-10 transition-colors"
          onClick={(e) => { e.stopPropagation(); navigate(rtl(-1)); }}
          data-testid="button-lightbox-prev"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
      )}

      {/* Next (visually right — goes to next in LTR, previous in RTL) */}
      {images.length > 1 && (
        <button
          className="absolute right-3 top-1/2 -translate-y-1/2 bg-white/10 hover:bg-white/20 text-white rounded-full p-2 z-10 transition-colors"
          onClick={(e) => { e.stopPropagation(); navigate(rtl(1)); }}
          data-testid="button-lightbox-next"
        >
          <ChevronRight className="w-6 h-6" />
        </button>
      )}

      {/* Image — stopPropagation prevents clicks on the image from closing the overlay */}
      <img
        src={images[current]}
        alt={`Image ${current + 1}`}
        className={cn(
          "max-w-[90vw] max-h-[90vh] object-contain rounded-xl transition-opacity duration-150 select-none",
          fading ? "opacity-0" : "opacity-100"
        )}
        onClick={(e) => e.stopPropagation()}
        draggable={false}
      />

      {/* Dot indicators */}
      {images.length > 1 && (
        <div className="absolute bottom-5 left-1/2 -translate-x-1/2 flex gap-1.5">
          {images.map((_, i) => (
            <button
              key={i}
              className={cn(
                "w-1.5 h-1.5 rounded-full transition-all",
                i === current ? "bg-white scale-125" : "bg-white/40"
              )}
              onClick={(e) => { e.stopPropagation(); setCurrent(i); }}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// ─── PostCard ────────────────────────────────────────────────────────────────

export function PostCard({ post }: { post: PostWithUser }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [dialogLightboxIndex, setDialogLightboxIndex] = useState<number | null>(null);
  const [commentText, setCommentText] = useState("");
  const [replyingTo, setReplyingTo] = useState<{ username: string; name: string } | null>(null);
  const commentInputRef = useRef<HTMLInputElement>(null);
  const likeMutation = useLikePost();
  const queryClient = useQueryClient();
  const { t } = useLanguage();
  const { requireAuth } = useAuthPrompt();
  const { isAuthenticated } = useAuth();

  const images: string[] = post.imageUrls && post.imageUrls.length > 0
    ? post.imageUrls
    : post.imageUrl
    ? [post.imageUrl]
    : [];

  const handleLike = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (!requireAuth()) return;
    likeMutation.mutate(post.id);
  };

  const initials = post.user?.firstName
    ? `${post.user.firstName[0]}${post.user.lastName?.[0] || ""}`
    : post.user?.email?.[0].toUpperCase() || "U";

  const { data: comments, isLoading: isLoadingComments } = useQuery({
    queryKey: [buildUrl(api.posts.comments.path, { id: post.id })],
    enabled: isExpanded,
  });

  const addCommentMutation = useMutation({
    mutationFn: async (content: string) => {
      const res = await fetch(buildUrl(api.posts.addComment.path, { id: post.id }), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
      });
      if (!res.ok) throw new Error("Failed to post comment");
      return res.json();
    },
    onSuccess: () => {
      setCommentText("");
      queryClient.invalidateQueries({ queryKey: [buildUrl(api.posts.comments.path, { id: post.id })] });
      queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
    },
  });

  const handlePostComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!requireAuth()) return;
    if (commentText.trim() && !addCommentMutation.isPending) {
      addCommentMutation.mutate(commentText);
      setReplyingTo(null);
    }
  };

  const handleReply = (c: any) => {
    if (!requireAuth()) return;
    const username = c.user?.username;
    const name = c.user?.firstName || (username ? `@${username}` : "User");
    setReplyingTo({ username: username || "", name });
    const mention = username ? `@${username} ` : "";
    setCommentText(mention);
    setTimeout(() => {
      commentInputRef.current?.focus();
      const len = mention.length;
      commentInputRef.current?.setSelectionRange(len, len);
    }, 50);
  };

  const cancelReply = () => {
    setReplyingTo(null);
    setCommentText("");
  };

  const CardContent = (
    <div
      className="group break-inside-avoid mb-6 bg-card rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-500 border border-border/50 hover:border-border cursor-pointer flex flex-col"
      onClick={() => setIsExpanded(true)}
      data-testid={`card-post-${post.id}`}
    >
      <div className="relative overflow-hidden rounded-t-3xl">
        <ImageGrid images={images} />
        {images.length > 0 && (
          <div className="absolute bottom-0 inset-x-0 p-4 bg-gradient-to-t from-black/60 via-black/20 to-transparent opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
            <p className="text-white font-display font-medium line-clamp-1">{post.content}</p>
          </div>
        )}
      </div>

      <div className="p-4 flex items-center justify-between bg-card">
        <div className="flex items-center gap-3">
          <Avatar className="w-8 h-8">
            <AvatarImage src={post.user?.profileImageUrl || ""} />
            <AvatarFallback>{initials}</AvatarFallback>
          </Avatar>
          <div>
            <p className="font-medium text-xs leading-none">
              {post.user?.firstName || (post.user?.username ? `@${post.user.username}` : post.user?.email?.split("@")[0])}
            </p>
            {post.user?.username && post.user?.firstName && (
              <p className="text-[9px] text-muted-foreground mt-0.5" dir="ltr">@{post.user.username}</p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={(e) => { e.stopPropagation(); handleLike(e); }}
            className="p-1.5 hover:bg-muted rounded-full transition-colors flex items-center gap-1 group"
            data-testid={`button-like-${post.id}`}
          >
            <Heart
              className={cn(
                "w-4 h-4 transition-all group-active:scale-125",
                post.hasLiked ? "fill-red-500 text-red-500 animate-heart" : "text-muted-foreground"
              )}
            />
            <span className={cn("text-[10px] font-bold", post.hasLiked ? "text-red-500" : "")}>
              {post.likesCount}
            </span>
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); setIsExpanded(true); }}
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
    <>
      <Dialog open={isExpanded} onOpenChange={setIsExpanded}>
        <DialogTrigger asChild>{CardContent}</DialogTrigger>
        <DialogContent
          hideClose
          className="max-w-6xl w-[95vw] h-[90vh] md:h-[80vh] p-0 overflow-hidden rounded-[2rem] border-none shadow-2xl"
        >
          <DialogTitle className="sr-only">
            {t("professionalArtist")} {post.user?.firstName}
          </DialogTitle>
          <div className="flex flex-col md:flex-row h-full overflow-hidden">
            {/* Image panel */}
            <div className="h-[40%] shrink-0 md:h-auto md:flex-1 bg-neutral-900 flex items-center justify-center overflow-hidden relative">
              {images.length > 0 ? (
                <>
                  {dialogLightboxIndex !== null ? (
                    <Lightbox
                      images={images}
                      initialIndex={dialogLightboxIndex}
                      onClose={() => setDialogLightboxIndex(null)}
                    />
                  ) : (
                    <>
                      {images.length === 1 ? (
                        <img
                          src={images[0]}
                          className="max-w-full max-h-full object-contain cursor-pointer"
                          alt="Full view"
                          onClick={() => setDialogLightboxIndex(0)}
                        />
                      ) : (
                        <div className="w-full h-full overflow-auto p-2">
                          <div
                            className={cn(
                              "grid gap-1 h-full",
                              images.length === 2 && "grid-cols-2",
                              images.length === 3 && "grid-cols-2",
                              images.length === 4 && "grid-cols-2 grid-rows-2"
                            )}
                          >
                            {images.map((src, i) => (
                              <div
                                key={i}
                                className={cn(
                                  "overflow-hidden rounded-xl cursor-pointer",
                                  images.length === 3 && i === 0 && "row-span-2"
                                )}
                                onClick={() => setDialogLightboxIndex(i)}
                              >
                                <img
                                  src={src}
                                  alt={`Image ${i + 1}`}
                                  className="w-full h-full object-cover hover:brightness-90 transition-all duration-200"
                                />
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                      {images.length > 1 && (
                        <div className="absolute bottom-3 right-3 bg-black/60 text-white text-[10px] font-bold px-2 py-0.5 rounded-full pointer-events-none">
                          {images.length} photos
                        </div>
                      )}
                    </>
                  )}
                </>
              ) : null}
            </div>

            {/* Sidebar */}
            <div className="flex-1 md:flex-none md:w-[400px] flex flex-col min-h-0 bg-card border-t md:border-t-0 md:border-l border-border/50 overflow-hidden">
              <div className="shrink-0 px-5 pt-5 pb-4 border-b border-border/50">
                <div className="flex items-center justify-between mb-3">
                  <Link
                    href={post.user?.username ? `/${post.user.username}` : `/profile`}
                    className="flex items-center gap-3 hover:opacity-80 transition-opacity"
                    onClick={() => setIsExpanded(false)}
                  >
                    <Avatar className="w-9 h-9 ring-2 ring-primary/10">
                      <AvatarImage src={post.user?.profileImageUrl || ""} />
                      <AvatarFallback>{initials}</AvatarFallback>
                    </Avatar>
                    <div>
                      <h3 className="font-bold text-sm leading-none">
                        {post.user?.firstName || (post.user?.username ? `@${post.user.username}` : t("artist"))}
                      </h3>
                      {post.user?.username && (
                        <p className="text-[10px] text-muted-foreground mt-0.5" dir="ltr">
                          @{post.user.username}
                        </p>
                      )}
                    </div>
                  </Link>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setIsExpanded(false)}
                    className="rounded-full h-8 w-8 shrink-0"
                    data-testid="button-close-dialog"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>

                {post.content && (
                  <p className="text-xs text-foreground/75 leading-relaxed mb-3 line-clamp-2">
                    {post.content}
                  </p>
                )}

                <div className="flex items-center gap-5">
                  <button onClick={() => handleLike()} className="flex items-center gap-1.5 group">
                    <Heart
                      className={cn(
                        "w-4 h-4 transition-all group-active:scale-125",
                        post.hasLiked ? "fill-red-500 text-red-500 animate-heart" : "text-muted-foreground"
                      )}
                    />
                    <span
                      className={cn(
                        "text-xs font-bold tabular-nums",
                        post.hasLiked ? "text-red-500" : "text-muted-foreground"
                      )}
                    >
                      {post.likesCount}
                    </span>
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
                    {t("comments")}
                    {post.commentsCount > 0 ? ` (${post.commentsCount})` : ""}
                  </p>

                  {isLoadingComments ? (
                    <div className="flex justify-center py-8">
                      <Loader2 className="w-5 h-5 animate-spin opacity-20" />
                    </div>
                  ) : !comments || comments.length === 0 ? (
                    <div className="text-center py-8 opacity-30">
                      <MessageCircle className="w-7 h-7 mx-auto mb-2" />
                      <p className="text-xs italic">{t("noCommentsYet")}</p>
                    </div>
                  ) : (() => {
                    // Build threaded structure: detect replies by @mention prefix
                    const sorted = [...comments].sort((a: any, b: any) =>
                      new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
                    );
                    const topLevel: any[] = [];
                    const repliesMap = new Map<number, any[]>();
                    for (const c of sorted) {
                      const replyMatch = c.content.match(/^@(\w+)\s/);
                      if (replyMatch) {
                        const mentioned = replyMatch[1].toLowerCase();
                        const idx = sorted.indexOf(c);
                        let parentId: number | null = null;
                        for (let i = idx - 1; i >= 0; i--) {
                          if (sorted[i].user?.username?.toLowerCase() === mentioned) {
                            parentId = sorted[i].id;
                            break;
                          }
                        }
                        if (parentId !== null) {
                          if (!repliesMap.has(parentId)) repliesMap.set(parentId, []);
                          repliesMap.get(parentId)!.push(c);
                          continue;
                        }
                      }
                      topLevel.push(c);
                    }

                    const renderComment = (c: any, isReply = false) => (
                      <div key={c.id} className={cn("flex gap-2.5 animate-in slide-in-from-bottom-2", isReply && "mt-2")}>
                        <Link 
                          href={c.user?.username ? `/${c.user.username}` : `/profile`}
                          onClick={() => setIsExpanded(false)}
                          className="shrink-0 hover:opacity-80 transition-opacity"
                        >
                          <Avatar className={isReply ? "w-6 h-6" : "w-7 h-7"}>
                            <AvatarImage src={c.user?.profileImageUrl || ""} />
                            <AvatarFallback>U</AvatarFallback>
                          </Avatar>
                        </Link>
                        <div className="flex-1 min-w-0">
                          <div className={cn("bg-muted/50 px-3 py-2.5 rounded-2xl rounded-tl-none", isReply && "bg-muted/30")}>
                            <Link 
                              href={c.user?.username ? `/${c.user.username}` : `/profile`}
                              onClick={() => setIsExpanded(false)}
                              className="hover:underline"
                            >
                              <p className="text-[11px] font-bold mb-0.5">
                                {c.user?.firstName || (c.user?.username ? `@${c.user.username}` : "User")}
                              </p>
                            </Link>
                            <p className="text-xs leading-normal break-words">
                              {c.content.split(/(\@\w+)/g).map((part: string, i: number) =>
                                part.startsWith('@') ? (
                                  <span key={i} className="text-primary font-semibold">{part}</span>
                                ) : part
                              )}
                            </p>
                          </div>
                          <div className="flex items-center gap-3 mt-1 ml-1">
                            <p className="text-[9px] text-muted-foreground">
                              {c.createdAt ? format(new Date(c.createdAt), "MMM d") : ""}
                            </p>
                            {!isReply && (
                              <button
                                onClick={() => handleReply(c)}
                                className="text-[9px] font-semibold text-muted-foreground hover:text-primary transition-colors flex items-center gap-0.5"
                              >
                                <CornerDownRight className="w-2.5 h-2.5" />
                                Reply
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );

                    return (
                      <div className="space-y-4">
                        {topLevel.map((c: any) => (
                          <div key={c.id}>
                            {renderComment(c)}
                            {repliesMap.has(c.id) && (
                              <div className="ml-9 mt-1 pl-3 border-l-2 border-border/40 space-y-1">
                                {repliesMap.get(c.id)!.map((r: any) => renderComment(r, true))}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    );
                  })()}
                </div>
              </ScrollArea>

              <div className="shrink-0 px-5 py-4 border-t border-border/50 bg-muted/5">
                {replyingTo && (
                  <div className="flex items-center justify-between mb-2 px-1">
                    <p className="text-[10px] text-muted-foreground flex items-center gap-1">
                      <CornerDownRight className="w-3 h-3" />
                      Replying to <span className="font-semibold text-primary">{replyingTo.name}</span>
                    </p>
                    <button onClick={cancelReply} className="text-[10px] text-muted-foreground hover:text-foreground transition-colors">
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                )}
                <form className="flex gap-2" onSubmit={handlePostComment}>
                  <Input
                    ref={commentInputRef}
                    placeholder={
                      isAuthenticated ? t("shareYourThoughts") : t("continueWithReplit")
                    }
                    className="rounded-full bg-background border-transparent focus-visible:ring-primary/20 h-9 text-xs"
                    dir="auto"
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    onFocus={() => {
                      if (!isAuthenticated) requireAuth();
                    }}
                    readOnly={!isAuthenticated}
                  />
                  <Button
                    type="submit"
                    size="icon"
                    className="rounded-full shrink-0 bg-primary h-9 w-9 shadow-lg shadow-primary/10"
                    disabled={
                      addCommentMutation.isPending || !commentText.trim() || !isAuthenticated
                    }
                  >
                    {addCommentMutation.isPending ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Send className="w-3.5 h-3.5" />
                    )}
                  </Button>
                </form>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
