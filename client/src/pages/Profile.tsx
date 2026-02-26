import { useState } from "react";
import { LogOut, Settings, Image as ImageIcon, User as UserIcon, Loader2, Check } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { usePosts } from "@/hooks/use-posts";
import { useArtists, useUpdateProfile } from "@/hooks/use-users";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { PostCard } from "@/components/PostCard";
import { RequestCommissionDialog } from "@/components/RequestCommissionDialog";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { useForm } from "react-hook-form";
import { useToast } from "@/hooks/use-toast";

import { useQuery } from "@tanstack/react-query";
import { useSearch } from "wouter/use-browser-location";

export function Profile() {
  const { user: currentUser, logout } = useAuth();
  const search = useSearch();
  const params = new URLSearchParams(search);
  const userId = params.get("userId");

  const { data: allPosts } = usePosts();
  const { data: artists } = useArtists();
  const { data: viewedUser, isLoading: isLoadingUser } = useQuery({
    queryKey: ["/api/users", userId],
    queryFn: async () => {
      if (!userId) return null;
      const res = await fetch(`/api/users/${userId}`);
      if (!res.ok) throw new Error("User not found");
      return res.json();
    },
    enabled: !!userId,
  });

  const user = userId ? viewedUser : currentUser;
  const isOwnProfile = !userId || userId === currentUser?.id;

  const updateProfile = useUpdateProfile();
  const { toast } = useToast();
  const [editOpen, setEditOpen] = useState(false);

  const form = useForm({
    defaultValues: {
      firstName: currentUser?.firstName || "",
      lastName: currentUser?.lastName || "",
      bio: currentUser?.bio || "",
      isArtist: currentUser?.isArtist || false,
      minCommissionPrice: currentUser?.minCommissionPrice || 0,
      profileImageUrl: currentUser?.profileImageUrl || "",
    }
  });

  if (isLoadingUser) return <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  if (!user) return null;

  const myPosts = allPosts?.filter(p => p.userId === user.id) || [];

  const onUpdateProfile = (data: any) => {
    updateProfile.mutate(data, {
      onSuccess: () => {
        setEditOpen(false);
        toast({ title: "Profile updated!" });
      }
    });
  };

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
              {user.isArtist && user.minCommissionPrice ? ` • Starts at $${user.minCommissionPrice}` : ''}
            </p>
            {user.bio && <p className="mt-4 max-w-2xl text-foreground/80">{user.bio}</p>}
          </div>

          <div className="flex gap-3 mt-4 sm:mt-0">
            {isOwnProfile ? (
              <>
                <Dialog open={editOpen} onOpenChange={setEditOpen}>
                  <DialogTrigger asChild>
                    <Button variant="outline" className="rounded-xl">
                      <Settings className="w-4 h-4 mr-2" /> Edit Profile
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-[500px] rounded-3xl">
                    <DialogHeader>
                      <DialogTitle className="text-2xl font-display">Edit Profile</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={form.handleSubmit(onUpdateProfile)} className="space-y-4 py-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>First Name</Label>
                          <Input {...form.register("firstName")} className="rounded-xl" />
                        </div>
                        <div className="space-y-2">
                          <Label>Last Name</Label>
                          <Input {...form.register("lastName")} className="rounded-xl" />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label>Profile Image URL</Label>
                        <Input {...form.register("profileImageUrl")} className="rounded-xl" />
                      </div>
                      <div className="space-y-2">
                        <Label>Bio</Label>
                        <Textarea {...form.register("bio")} className="rounded-xl min-h-[100px]" />
                      </div>
                      <div className="flex items-center space-x-2 p-4 bg-muted/30 rounded-2xl">
                        <Checkbox 
                          id="isArtist" 
                          checked={form.watch("isArtist")}
                          onCheckedChange={(checked) => form.setValue("isArtist", !!checked)}
                        />
                        <Label htmlFor="isArtist" className="font-medium cursor-pointer">I am an Artist (allow commissions)</Label>
                      </div>
                      {form.watch("isArtist") && (
                        <div className="space-y-2">
                          <Label>Minimum Commission Budget ($)</Label>
                          <Input type="number" {...form.register("minCommissionPrice", { valueAsNumber: true })} className="rounded-xl" />
                        </div>
                      )}
                      <Button type="submit" className="w-full rounded-xl h-12 mt-4" disabled={updateProfile.isPending}>
                        {updateProfile.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Check className="w-4 h-4 mr-2" />}
                        Save Changes
                      </Button>
                    </form>
                  </DialogContent>
                </Dialog>
                <Button variant="ghost" className="rounded-xl text-red-500 hover:text-red-600 hover:bg-red-50" onClick={() => logout()}>
                  <LogOut className="w-4 h-4 mr-2" /> Logout
                </Button>
              </>
            ) : (
              user.isArtist && <RequestCommissionDialog artist={user as any} />
            )}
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
