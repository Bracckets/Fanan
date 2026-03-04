import { useState } from "react";
import { Search as SearchIcon, Users, UserCheck, Shield } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useArtists } from "@/hooks/use-users";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { RequestCommissionDialog } from "@/components/RequestCommissionDialog";
import { useLanguage } from "@/lib/i18n";
import { useAuth } from "@/hooks/use-auth";
import { Link } from "wouter";
import { Skeleton } from "@/components/ui/skeleton";
import { useSEO } from "@/hooks/use-seo";
import { Button } from "@/components/ui/button";

export function Search() {
  const [query, setQuery] = useState("");
  const [artistsOnly, setArtistsOnly] = useState(true);
  const { data: users, isLoading } = useArtists();
  const { t, lang } = useLanguage();
  const { user: currentUser } = useAuth();
  useSEO({
    title: artistsOnly ? "Find Artists" : "Search Users",
    description: "Search for talented artists and commission custom artwork. Browse artist profiles, portfolios, and pricing on Fanan.",
  });

  const filteredUsers = users?.filter(a => 
    a.id !== currentUser?.id &&
    (a.firstName?.toLowerCase().includes(query.toLowerCase()) || 
     a.lastName?.toLowerCase().includes(query.toLowerCase()) ||
     a.username?.toLowerCase().includes(query.toLowerCase()) ||
     a.email?.toLowerCase().includes(query.toLowerCase()) ||
     !query) &&
     (artistsOnly ? a.isArtist : true)
  ) || [];

  return (
    <div className="animate-in fade-in duration-500 max-w-3xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-display font-bold text-foreground">
          {artistsOnly ? t('findArtists') : t('search')}
        </h1>
      </div>
      
      <div className="relative mb-6">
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

      <div className={`flex mb-12 ${lang === 'ar' ? 'justify-start' : 'justify-end'}`}>
        <div
          className="flex items-center p-1 rounded-2xl border border-border/50 bg-muted/30 backdrop-blur-sm gap-1"
          data-testid="toggle-artists-only"
          dir="ltr"
        >
          <button
            onClick={() => setArtistsOnly(true)}
            className={`relative px-4 py-1.5 rounded-xl text-xs font-semibold transition-all duration-200 border-0 shadow-none ${
              artistsOnly
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {t('artistsOnly')}
          </button>
          <button
            onClick={() => setArtistsOnly(false)}
            className={`relative px-4 py-1.5 rounded-xl text-xs font-semibold transition-all duration-200 border-0 shadow-none ${
              !artistsOnly
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {t('allUsers')}
          </button>
        </div>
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
        ) : filteredUsers.length === 0 && (query || !isLoading) ? (
          <p className="text-center text-muted-foreground py-10">
            {query ? <>{artistsOnly ? t('noArtistsFound') : t('noUsersFound')} "{query}"</> : null}
          </p>
        ) : (
          filteredUsers.map(user => (
            <div key={user.id} className="bg-card p-4 sm:p-6 rounded-3xl border border-border/50 flex flex-col sm:flex-row items-center gap-4 hover:shadow-md transition-shadow">
              <Link href={user.username ? `/${user.username}` : `/profile`} className="flex flex-col sm:flex-row items-center gap-4 flex-1 cursor-pointer group">
                <Avatar className="w-16 h-16 transition-transform group-hover:scale-105">
                  <AvatarImage src={user.profileImageUrl || ""} />
                  <AvatarFallback className="bg-primary/10 text-primary text-xl">
                    {user.firstName?.[0] || user.email?.[0].toUpperCase() || 'U'}
                  </AvatarFallback>
                </Avatar>
                
                <div className="text-center sm:text-left">
                  <div className="flex items-center gap-2 justify-center sm:justify-start">
                    <h3 className="font-bold text-lg font-display group-hover:text-primary transition-colors">
                      {user.firstName || (
                        user.username
                          ? <span dir="ltr">@{user.username}</span>
                          : user.email?.split('@')[0]
                      )}
                    </h3>
                    {user.isArtist && (
                      <Shield className="w-3.5 h-3.5 text-primary fill-primary/10" />
                    )}
                  </div>
                  {user.username && user.firstName && (
                    <p className={`text-xs text-muted-foreground mb-0.5 ${lang === "ar" ? "sm:text-right" : "sm:text-left"}`} dir="ltr">@{user.username}</p>
                  )}
                  <p className="text-sm text-muted-foreground line-clamp-1">{user.bio || (user.isArtist ? t('digitalArtist') : 'Fanan User')}</p>
                </div>
              </Link>
              
              <div className="w-full sm:w-auto mt-2 sm:mt-0 min-w-[200px]">
                {user.isArtist ? (
                  <RequestCommissionDialog artist={user} />
                ) : (
                  <Link href={`/${user.username}`}>
                    <Button variant="outline" className="w-full rounded-xl">{t('viewProfile')}</Button>
                  </Link>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
