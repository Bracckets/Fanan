import { useState } from "react";
import { LogOut, Settings, Image as ImageIcon } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { usePosts } from "@/hooks/use-posts";
import { useArtists } from "@/hooks/use-users";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { PostCard } from "@/components/PostCard";
import { RequestCommissionDialog } from "@/components/RequestCommissionDialog";

export function Profile() {
  const { user, logout } = useAuth();
  const { data: allPosts } = usePosts();
  const { data: artists } = useArtists();
  const [isEditing, setIsEditing] = useState(false);

  if (!user) return null;

  // In a real app, we'd fetch posts for this specific user. 
  // Filtering here for MVP simplicity.
  const myPosts = allPosts?.filter(p => p.userId === user.id) || [];

  return (
    <div className="animate-in fade-in duration-500">
      {/* Profile Header */}
      <div className="bg-card rounded-3xl p-6 sm:p-10 border border-border/50 shadow-sm relative overflow-hidden mb-10">
        <div className="absolute top-0 inset-x-0 h-32 bg-gradient-to-r from-primary/20 to-orange-400/20" />
        
        <div className="relative z-10 flex flex-col sm:flex-row items-center sm:items-end gap-6 pt-16">
          <Avatar className="w-32 h-32 border-4 border-card shadow-xl">
            <AvatarImage src={user.profileImageUrl || ""} />
            <AvatarFallback className="text-4xl bg-primary/10 text-primary font-display">
              {user.firstName?.[0] || user.email?.[0].toUpperCase() || 'U'}
            </AvatarFallback>
          </Avatar>
          
          <div className="flex-1 text-center sm:text-left">
            <h1 className="text-3xl font-display font-bold">
              {user.firstName ? `${user.firstName} ${user.lastName || ''}` : user.email?.split('@')[0]}
            </h1>
            <p className="text-muted-foreground font-medium mt-1">
              {user.isArtist ? 'Visual Artist' : 'Art Collector'}
            </p>
            {user.bio && <p className="mt-4 max-w-2xl text-foreground/80">{user.bio}</p>}
          </div>

          <div className="flex gap-3 mt-4 sm:mt-0">
            <Button variant="outline" className="rounded-xl">
              <Settings className="w-4 h-4 mr-2" /> Edit Profile
            </Button>
            <Button variant="ghost" className="rounded-xl text-red-500 hover:text-red-600 hover:bg-red-50" onClick={() => logout()}>
              <LogOut className="w-4 h-4 mr-2" /> Logout
            </Button>
          </div>
        </div>
      </div>

      {/* Portfolio / Collection */}
      <div className="space-y-6">
        <h2 className="text-2xl font-display font-bold flex items-center gap-2">
          <ImageIcon className="w-6 h-6 text-primary" />
          {user.isArtist ? 'Portfolio' : 'Collection'}
        </h2>

        {myPosts.length === 0 ? (
          <div className="text-center py-20 bg-muted/30 rounded-3xl border border-dashed border-border">
            <h3 className="text-xl font-semibold mb-2">Nothing to show yet</h3>
            <p className="text-muted-foreground">Upload artworks to build your portfolio.</p>
          </div>
        ) : (
          <div className="columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6">
            {myPosts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        )}
      </div>

      {/* Discover Artists (If Collector) - just a quick addition to show RequestCommissionDialog usage */}
      {!user.isArtist && artists && artists.length > 0 && (
        <div className="mt-16 space-y-6">
          <h2 className="text-2xl font-display font-bold">Featured Artists</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {artists.filter(a => a.id !== user.id).slice(0,3).map(artist => (
              <div key={artist.id} className="bg-card p-6 rounded-3xl border border-border/50 text-center flex flex-col items-center gap-4">
                <Avatar className="w-20 h-20">
                  <AvatarImage src={artist.profileImageUrl || ""} />
                  <AvatarFallback>{artist.firstName?.[0] || 'A'}</AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="font-bold">{artist.firstName || 'Artist'}</h3>
                  <p className="text-sm text-muted-foreground line-clamp-2 mt-2">{artist.bio || 'Digital creator available for work.'}</p>
                </div>
                <div className="w-full mt-auto pt-4">
                  <RequestCommissionDialog artist={artist} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
