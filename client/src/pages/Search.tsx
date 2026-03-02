import { useState } from "react";
import { Search as SearchIcon, Users } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useArtists } from "@/hooks/use-users";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { RequestCommissionDialog } from "@/components/RequestCommissionDialog";
import { useLanguage } from "@/lib/i18n";
import { useAuth } from "@/hooks/use-auth";
import { Link } from "wouter";
import { Skeleton } from "@/components/ui/skeleton";
import { useSEO } from "@/hooks/use-seo";

export function Search() {
  const [query, setQuery] = useState("");
  const { data: artists, isLoading } = useArtists();
  const { t } = useLanguage();
  const { user: currentUser } = useAuth();
  useSEO({
    title: "Find Artists",
    description: "Search for talented artists and commission custom artwork. Browse artist profiles, portfolios, and pricing on Fanan.",
  });

  const filteredArtists = artists?.filter(a => 
    a.id !== currentUser?.id &&
    (a.firstName?.toLowerCase().includes(query.toLowerCase()) || 
     a.lastName?.toLowerCase().includes(query.toLowerCase()) ||
     a.email?.toLowerCase().includes(query.toLowerCase())) &&
     a.isArtist
  ) || [];

  return (
    <div className="animate-in fade-in duration-500 max-w-3xl mx-auto">
      <h1 className="text-3xl md:text-4xl font-display font-bold text-foreground mb-8">{t('findArtists')}</h1>
      
      <div className="relative mb-12">
        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
          <SearchIcon className="h-5 w-5 text-muted-foreground" />
        </div>
        <Input
          type="text"
          placeholder={t('searchByName')}
          className="pl-11 h-14 rounded-2xl text-lg bg-card border-border/50 shadow-sm focus:bg-background transition-colors"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      <div className="space-y-4">
        {isLoading ? (
          [...Array(3)].map((_, i) => (
            <div key={i} className="bg-card p-4 sm:p-6 rounded-3xl border border-border/50 flex flex-col sm:flex-row items-center gap-4">
              <Skeleton className="w-16 h-16 rounded-full shrink-0" />
              <div className="flex-1 space-y-2 text-center sm:text-left">
                <Skeleton className="h-5 w-32 mx-auto sm:mx-0" />
                <Skeleton className="h-3 w-48 mx-auto sm:mx-0" />
              </div>
              <Skeleton className="h-10 w-full sm:w-32 rounded-xl" />
            </div>
          ))
        ) : filteredArtists.length === 0 && query ? (
          <p className="text-center text-muted-foreground py-10">{t('noArtistsFound')} "{query}"</p>
        ) : (
          filteredArtists.map(artist => (
            <div key={artist.id} className="bg-card p-4 sm:p-6 rounded-3xl border border-border/50 flex flex-col sm:flex-row items-center gap-4 hover:shadow-md transition-shadow">
              <Link href={artist.username ? `/${artist.username}` : `/profile`} className="flex flex-col sm:flex-row items-center gap-4 flex-1 cursor-pointer group">
                <Avatar className="w-16 h-16 transition-transform group-hover:scale-105">
                  <AvatarImage src={artist.profileImageUrl || ""} />
                  <AvatarFallback className="bg-primary/10 text-primary text-xl">
                    {artist.firstName?.[0] || artist.email?.[0].toUpperCase() || 'A'}
                  </AvatarFallback>
                </Avatar>
                
                <div className="text-center sm:text-left">
                  <h3 className="font-bold text-lg font-display group-hover:text-primary transition-colors">
                    {artist.firstName || (artist.username ? `@${artist.username}` : artist.email?.split('@')[0])}
                  </h3>
                  {artist.username && artist.firstName && (
                    <p className="text-xs text-muted-foreground mb-0.5">@{artist.username}</p>
                  )}
                  <p className="text-sm text-muted-foreground line-clamp-1">{artist.bio || t('digitalArtist')}</p>
                </div>
              </Link>
              
              <div className="w-full sm:w-auto mt-2 sm:mt-0 min-w-[200px]">
                <RequestCommissionDialog artist={artist} />
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
