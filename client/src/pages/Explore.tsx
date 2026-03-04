import { useState, useCallback, useEffect, useRef } from "react";
import { Loader2, Flame, Sparkles, Compass, Users } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { PostCard } from "@/components/PostCard";
import { useLanguage } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { api } from "@shared/routes";
import { Skeleton } from "@/components/ui/skeleton";
import { useSEO } from "@/hooks/use-seo";

type FeedTab = "for_you" | "following";

const SECTION_META: Record<string, { label: string; icon: typeof Flame; className: string }> = {
  trending:    { label: "Trending",      icon: Flame,    className: "text-orange-500 dark:text-orange-400" },
  discovery:   { label: "New Creators",  icon: Compass,  className: "text-violet-500 dark:text-violet-400" },
  recommended: { label: "Recommended",   icon: Sparkles, className: "text-blue-500 dark:text-blue-400" },
  following:   { label: "Following",     icon: Users,    className: "text-green-500 dark:text-green-400" },
};

function SectionLabel({ section }: { section: string }) {
  const { t } = useLanguage();
  const meta = SECTION_META[section];
  if (!meta) return null;
  const Icon = meta.icon;
  const label = section === "trending" ? t("trending") : 
                section === "discovery" ? t("newCreators") : 
                section === "recommended" ? t("recommended") : 
                section === "following" ? t("following") : meta.label;
  return (
    <div className={cn("flex items-center gap-2 mb-3 mt-1", meta.className)}>
      <Icon className="w-3.5 h-3.5 shrink-0" />
      <span className="text-[11px] font-bold uppercase tracking-widest">{label}</span>
      <div className="flex-1 h-px bg-current opacity-20" />
    </div>
  );
}

function groupBySectionInOrder(posts: any[]): { section: string; posts: any[] }[] {
  const order: string[] = [];
  const map: Record<string, any[]> = {};
  for (const post of posts) {
    const section = post.feedSection || "recommended";
    if (!map[section]) { map[section] = []; order.push(section); }
    map[section].push(post);
  }
  return order.map(section => ({ section, posts: map[section] }));
}

const WEBSITE_JSONLD = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "name": "Fanan | فنان",
  "url": "https://fanan.replit.app",
  "description": "Art commission platform connecting artists and collectors in the Arab world.",
  "potentialAction": {
    "@type": "SearchAction",
    "target": {
      "@type": "EntryPoint",
      "urlTemplate": "https://fanan.replit.app/search?q={search_term_string}",
    },
    "query-input": "required name=search_term_string",
  },
};

export function Explore() {
  const { t } = useLanguage();
  useSEO({
    title: "Discover Art & Commissions",
    description: "Browse the latest artworks from talented artists. Discover trending pieces, follow creators, and commission custom artwork on Fanan.",
    jsonLd: WEBSITE_JSONLD,
    jsonLdId: "website",
  });
  const [activeTab, setActiveTab] = useState<FeedTab>("for_you");
  const [page, setPage] = useState(1);
  const [accumulatedPosts, setAccumulatedPosts] = useState<any[]>([]);
  const [feedHasMore, setFeedHasMore] = useState(false);
  const lastTabRef = useRef<FeedTab>(activeTab);

  const { data, isLoading, isFetching } = useQuery({
    queryKey: [api.posts.feed.path, activeTab, page],
    queryFn: async () => {
      const res = await fetch(`${api.posts.feed.path}?tab=${activeTab}&page=${page}&limit=12`);
      if (!res.ok) throw new Error("Failed to fetch feed");
      return res.json() as Promise<{ posts: any[]; hasMore: boolean; page: number }>;
    },
    staleTime: 30_000,
  });

  useEffect(() => {
    if (!data) return;
    if (data.page === 1 || lastTabRef.current !== activeTab) {
      setAccumulatedPosts(data.posts);
    } else {
      setAccumulatedPosts(prev => {
        const existingIds = new Set(prev.map((p: any) => p.id));
        const newPosts = data.posts.filter((p: any) => !existingIds.has(p.id));
        return [...prev, ...newPosts];
      });
    }
    setFeedHasMore(data.hasMore);
    lastTabRef.current = activeTab;
  }, [data]);

  const handleTabChange = useCallback((tab: FeedTab) => {
    setActiveTab(tab);
    setPage(1);
    setAccumulatedPosts([]);
    setFeedHasMore(false);
  }, []);

  const handleLoadMore = useCallback(() => {
    setPage(p => p + 1);
  }, []);

  const sections = groupBySectionInOrder(accumulatedPosts);

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Header */}
      <div>
        <h1 className="text-3xl md:text-4xl font-display font-bold text-foreground">{t('explore')}</h1>
        <p className="text-muted-foreground mt-1 text-base">{t('exploreSubtitle')}</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-muted/40 p-1 rounded-2xl w-fit">
        {(["for_you", "following"] as FeedTab[]).map((tab) => {
          const Icon = tab === "for_you" ? Sparkles : Users;
          const label = tab === "for_you" ? t("forYou") : t("following");
          return (
            <button
              key={tab}
              type="button"
              onClick={() => handleTabChange(tab)}
              className={cn(
                "flex items-center gap-1.5 px-5 py-2 rounded-xl text-sm font-semibold transition-all",
                activeTab === tab
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
              data-testid={`tab-${tab}`}
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
            </button>
          );
        })}
      </div>

      {/* Feed */}
      {isLoading && page === 1 ? (
        <div className="columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="break-inside-avoid bg-card rounded-3xl overflow-hidden border border-border/50 p-0">
              <Skeleton className="w-full aspect-[4/5] rounded-none" />
              <div className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Skeleton className="w-8 h-8 rounded-full" />
                  <Skeleton className="h-3 w-24" />
                </div>
                <div className="flex gap-2">
                  <Skeleton className="w-10 h-6 rounded-full" />
                  <Skeleton className="w-10 h-6 rounded-full" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : accumulatedPosts.length === 0 ? (
        <EmptyState tab={activeTab} />
      ) : (
        <div className="space-y-8">
          {sections.map(({ section, posts: sectionPosts }) => (
            <section key={section}>
              <SectionLabel section={section} />
              <div className="columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6">
                {sectionPosts.map(post => (
                  <div key={post.id} className="break-inside-avoid">
                    <PostCard post={post} />
                  </div>
                ))}
              </div>
            </section>
          ))}

          {(feedHasMore || (isFetching && page > 1)) && (
            <div className="flex justify-center pt-2">
              <Button
                variant="outline"
                className="rounded-2xl px-8"
                onClick={handleLoadMore}
                disabled={isFetching}
                data-testid="button-load-more"
              >
                {isFetching && page > 1
                  ? <><Loader2 className="w-4 h-4 animate-spin mr-2" /> {t("loading")}</>
                  : t("loadMore")
                }
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function EmptyState({ tab }: { tab: FeedTab }) {
  const { t } = useLanguage();
  if (tab === "following") {
    return (
      <div className="text-center py-20 bg-muted/30 rounded-3xl border border-dashed border-border">
        <Users className="w-12 h-12 mx-auto mb-4 opacity-20" />
        <h3 className="text-xl font-semibold mb-2">{t("noPostsFollowing")}</h3>
        <p className="text-muted-foreground text-sm">{t("followArtistsToSee")}</p>
      </div>
    );
  }
  return (
    <div className="text-center py-20 bg-muted/30 rounded-3xl border border-dashed border-border">
      <h3 className="text-xl font-semibold mb-2">{t('noArtworksYet')}</h3>
      <p className="text-muted-foreground">{t('beFirstToShare')}</p>
    </div>
  );
}

