import { useState, useEffect, useRef } from "react";
import { useSEO } from "@/hooks/use-seo";
import {
  LogOut,
  Settings,
  Image as ImageIcon,
  Loader2,
  Check,
  UserPlus,
  UserCheck,
  Globe,
  Camera,
  AtSign,
  Pin,
  PinOff,
  Star,
} from "lucide-react";
import { FollowListModal } from "@/components/FollowListModal";
import { PhoneVerificationDialog } from "@/components/PhoneVerificationDialog";
import { ImageUploadField } from "@/components/ImageUploadField";
import { useAuth } from "@/hooks/use-auth";
import { usePosts } from "@/hooks/use-posts";
import { useArtists, useUpdateProfile } from "@/hooks/use-users";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { PostCard } from "@/components/PostCard";
import { RequestCommissionDialog } from "@/components/RequestCommissionDialog";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { useForm } from "react-hook-form";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLanguage } from "@/lib/i18n";
import { RiyalSymbol } from "@/components/RiyalSymbol";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuthPrompt } from "@/contexts/auth-prompt";

export function Profile({ usernameParam }: { usernameParam?: string } = {}) {
  const { user: currentUser, logout } = useAuth();
  const { requireAuth } = useAuthPrompt();
  const queryClient = useQueryClient();
  const { t, lang, setLang } = useLanguage();

  const { data: allPosts } = usePosts();
  const { data: artists } = useArtists();

  const { data: viewedUser, isLoading: isLoadingUser } = useQuery({
    queryKey: ["/api/users/by-username", usernameParam],
    queryFn: async () => {
      if (!usernameParam) return null;
      const res = await fetch(`/api/users/by-username/${usernameParam}`);
      if (!res.ok) throw new Error("User not found");
      return res.json();
    },
    enabled: !!usernameParam,
  });

  const user = usernameParam ? viewedUser : currentUser;
  const userId = user?.id;
  const isOwnProfile =
    !usernameParam || (!!currentUser && user?.id === currentUser.id);

  const { data: followStatus } = useQuery({
    queryKey: ["/api/users", userId, "follow-status"],
    queryFn: async () => {
      const res = await fetch(`/api/users/${userId}/follow-status`, {
        credentials: "include",
      });
      if (!res.ok)
        return { isFollowing: false, followersCount: 0, followingCount: 0 };
      return res.json();
    },
    enabled: !!userId && !isOwnProfile,
  });

  const myFollowStatus = useQuery({
    queryKey: ["/api/users", currentUser?.id, "follow-status"],
    queryFn: async () => {
      const res = await fetch(`/api/users/${currentUser?.id}/follow-status`, {
        credentials: "include",
      });
      if (!res.ok)
        return { isFollowing: false, followersCount: 0, followingCount: 0 };
      return res.json();
    },
    enabled: isOwnProfile && !!currentUser?.id,
  });

  const followMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch(`/api/users/${userId}/follow`, {
        method: "POST",
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["/api/users", userId, "follow-status"],
      });
    },
  });

  const profileName =
    [user?.firstName, user?.lastName].filter(Boolean).join(" ") ||
    user?.username ||
    "Artist";
  const profileDesc = user?.bio
    ? user.bio
    : user?.isArtist
      ? `Commission custom artwork from ${user?.firstName || "this artist"} on Fanan.`
      : `View ${user?.firstName || "this user"}'s art collection on Fanan.`;
  const profileJsonLd = user
    ? {
        "@context": "https://schema.org",
        "@type": "ProfilePage",
        name: profileName,
        description: profileDesc,
        url: `https://fanan.replit.app/${user.username || ""}`,
        ...(user.profileImageUrl ? { image: user.profileImageUrl } : {}),
        mainEntity: {
          "@type": user.isArtist ? "Person" : "Person",
          name: profileName,
          description: profileDesc,
          ...(user.profileImageUrl ? { image: user.profileImageUrl } : {}),
        },
      }
    : undefined;

  useSEO({
    title: user?.firstName ? `${profileName}'s Profile` : "Artist Profile",
    description: profileDesc,
    ogImage: user?.profileImageUrl || undefined,
    ogType: "profile",
    ...(profileJsonLd ? { jsonLd: profileJsonLd, jsonLdId: "profile" } : {}),
  });

  const updateProfile = useUpdateProfile();
  const { toast } = useToast();
  const [editOpen, setEditOpen] = useState(false);
  const [verifyOpen, setVerifyOpen] = useState(false);
  const [pendingFormData, setPendingFormData] = useState<any>(null);
  const [followListMode, setFollowListMode] = useState<
    "followers" | "following" | null
  >(null);

  const [handleInput, setHandleInput] = useState(currentUser?.username || "");
  const [handleStatus, setHandleStatus] = useState<
    | "idle"
    | "checking"
    | "available"
    | "taken"
    | "invalid"
    | "reserved"
    | "unchanged"
  >("idle");
  const handleDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (editOpen) {
      setHandleInput(currentUser?.username || "");
      setHandleStatus("idle");
    }
  }, [editOpen, currentUser?.username]);

  const checkHandle = (value: string) => {
    const v = value.trim();
    if (v === currentUser?.username) {
      setHandleStatus("unchanged");
      return;
    }
    if (!v) {
      setHandleStatus("idle");
      return;
    }
    setHandleStatus("checking");
    if (handleDebounceRef.current) clearTimeout(handleDebounceRef.current);
    handleDebounceRef.current = setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/users/check-username?handle=${encodeURIComponent(v)}`,
        );
        const data = await res.json();
        if (data.available) {
          setHandleStatus("available");
        } else if (data.reason === "invalid_format") {
          setHandleStatus("invalid");
        } else if (data.reason === "reserved") {
          setHandleStatus("reserved");
        } else {
          setHandleStatus("taken");
        }
      } catch {
        setHandleStatus("idle");
      }
    }, 400);
  };

  const saveHandle = () => {
    const v = handleInput.trim();
    updateProfile.mutate({ username: v } as any, {
      onSuccess: () => {
        setHandleStatus("unchanged");
        toast({ title: t("profileUpdated") });
        queryClient.invalidateQueries({ queryKey: ["/api/users/me"] });
      },
      onError: (err: any) => {
        toast({
          title: err?.message || "Failed to update handle",
          variant: "destructive",
        });
      },
    });
  };

  const magnumOpusMutation = useMutation({
    mutationFn: async (postId: number | null) => {
      const res = await fetch("/api/users/magnum-opus", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ postId }),
      });
      if (!res.ok) throw new Error("Failed");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users/me"] });
      queryClient.invalidateQueries({
        queryKey: ["/api/users/by-username", usernameParam],
      });
    },
    onError: () => {
      toast({ title: "Failed to update", variant: "destructive" });
    },
  });

  const form = useForm({
    values: {
      firstName: currentUser?.firstName || "",
      lastName: currentUser?.lastName || "",
      bio: currentUser?.bio || "",
      isArtist: currentUser?.isArtist || false,
      minCommissionPrice: currentUser?.minCommissionPrice || 0,
      profileImageUrl: currentUser?.profileImageUrl || "",
      headerImageUrl: currentUser?.headerImageUrl || "",
      paymentInfo: currentUser?.paymentInfo || "",
    },
  });

  useEffect(() => {
    if (currentUser) {
      form.reset({
        firstName: currentUser.firstName || "",
        lastName: currentUser.lastName || "",
        bio: currentUser.bio || "",
        isArtist: currentUser.isArtist || false,
        minCommissionPrice: currentUser.minCommissionPrice || 0,
        profileImageUrl: currentUser.profileImageUrl || "",
        headerImageUrl: currentUser.headerImageUrl || "",
        paymentInfo: currentUser.paymentInfo || "",
      });
    }
  }, [currentUser, form]);

  if (isLoadingUser)
    return (
      <div className="animate-in fade-in duration-500">
        <div className="bg-card rounded-3xl border border-border/50 shadow-sm relative overflow-hidden mb-10">
          <Skeleton className="h-48 sm:h-64 w-full rounded-none" />
          <div className="px-6 sm:px-10 pb-8 relative z-10">
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 -mt-16 sm:-mt-20">
              <Skeleton className="w-32 h-32 sm:w-40 sm:h-40 rounded-full border-4 border-card shadow-xl" />
              <div className="flex-1 text-center sm:text-start pt-2 sm:pt-24 space-y-4">
                <Skeleton className="h-10 w-48 mx-auto sm:mx-0" />
                <Skeleton className="h-4 w-32 mx-auto sm:mx-0" />
                <div className="flex gap-6 mt-6 justify-center sm:justify-start">
                  <Skeleton className="h-10 w-20" />
                  <Skeleton className="h-10 w-20" />
                  <Skeleton className="h-10 w-20" />
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6">
          {[...Array(3)].map((_, i) => (
            <div
              key={i}
              className="break-inside-avoid bg-card rounded-3xl overflow-hidden border border-border/50 p-0"
            >
              <Skeleton className="w-full aspect-[4/5] rounded-none" />
              <div className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Skeleton className="w-8 h-8 rounded-full" />
                  <Skeleton className="h-3 w-24" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  if (!user) return null;

  const myPosts = allPosts?.filter((p) => p.userId === user.id) || [];
  const currentFollowStatus = isOwnProfile ? myFollowStatus.data : followStatus;

  const doSaveProfile = (data: any) => {
    if (!currentUser) {
      toast({
        title: t("failedToUpdate"),
        description: t("loginRequired"),
        variant: "destructive",
      });
      return;
    }
    updateProfile.mutate(data, {
      onSuccess: () => {
        setEditOpen(false);
        setPendingFormData(null);
        toast({ title: t("profileUpdated") });
      },
    });
  };

  const onUpdateProfile = (data: any) => {
    if (!currentUser) {
      toast({
        title: t("failedToUpdate"),
        description: t("loginRequired"),
        variant: "destructive",
      });
      return;
    }
    if (data.isArtist && !currentUser.phoneVerified) {
      setPendingFormData(data);
      setVerifyOpen(true);
      return;
    }
    doSaveProfile(data);
  };

  const handleVerified = () => {
    setVerifyOpen(false);
    if (pendingFormData) {
      doSaveProfile(pendingFormData);
    }
  };

  return (
    <div className="animate-in fade-in duration-500">
      <PhoneVerificationDialog
        open={verifyOpen}
        onClose={() => {
          setVerifyOpen(false);
          setPendingFormData(null);
        }}
        onVerified={handleVerified}
      />
      <div className="bg-card rounded-3xl border border-border/50 shadow-sm relative overflow-hidden mb-10">
        <div className="h-48 sm:h-64 relative bg-muted group">
          {user.headerImageUrl ? (
            <img
              src={user.headerImageUrl}
              alt="Header"
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-r from-primary/20 to-orange-400/20" />
          )}
        </div>

        <div className="px-6 sm:px-10 pb-8 relative z-10">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 -mt-16 sm:-mt-20">
            <Avatar className="w-32 h-32 sm:w-40 sm:h-40 border-4 border-card shadow-xl shrink-0">
              <AvatarImage src={user.profileImageUrl || ""} />
              <AvatarFallback className="text-4xl bg-primary/10 text-primary font-display">
                {user.firstName?.[0] || user.email?.[0].toUpperCase() || "U"}
              </AvatarFallback>
            </Avatar>

            <div className="flex-1 text-center sm:text-start pt-2 sm:pt-24">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex-1">
                  <h1 className="text-2xl sm:text-3xl font-display font-bold text-foreground flex items-center gap-2 justify-center sm:justify-start">
                    {user.firstName ? (
                      `${user.firstName} ${user.lastName || ""}`.trim()
                    ) : user.username ? (
                      <span dir="ltr">@{user.username}</span>
                    ) : (
                      user.email?.split("@")[0]
                    )}
                    {user.isArtist && user.phoneVerified && (
                      <span className="flex items-center shrink-0">
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          className="w-6 h-6 text-primary fill-current"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <path
                            d="M9 12L11 14L15 10M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z"
                            stroke="white"
                            strokeWidth="2.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </span>
                    )}
                  </h1>
                  {user.username && user.firstName && (
                    <p
                      className={`text-sm text-muted-foreground mt-0.5 flex items-center gap-0.5 justify-center ${lang === "ar" ? "sm:justify-end" : "sm:justify-start"}`}
                      dir="ltr"
                    >
                      <AtSign className="w-3 h-3" />
                      {user.username}
                    </p>
                  )}
                  {user.isArtist && user.minCommissionPrice ? (
                    <p
                      className="text-primary font-semibold mt-1 text-lg flex items-center gap-1 justify-center sm:justify-start"
                      dir={lang === "ar" ? "rtl" : "ltr"}
                    >
                      <span>{t("startsAt")}</span>
                      <span className="flex items-center gap-1">
                        <RiyalSymbol className="w-4 h-4" />
                        <span>{user.minCommissionPrice}</span>
                      </span>
                    </p>
                  ) : null}
                </div>

                <div className="flex flex-wrap gap-3 justify-center sm:justify-end">
                  {isOwnProfile ? (
                    <>
                      <Dialog
                        open={editOpen}
                        onOpenChange={(open) => {
                          setEditOpen(open);
                          if (open) {
                            form.reset({
                              firstName: currentUser?.firstName || "",
                              lastName: currentUser?.lastName || "",
                              bio: currentUser?.bio || "",
                              isArtist: currentUser?.isArtist || false,
                              minCommissionPrice:
                                currentUser?.minCommissionPrice || 0,
                              profileImageUrl:
                                currentUser?.profileImageUrl || "",
                              headerImageUrl: currentUser?.headerImageUrl || "",
                              paymentInfo: currentUser?.paymentInfo || "",
                            });
                          }
                        }}
                      >
                        <DialogTrigger asChild>
                          <Button
                            variant="outline"
                            className="rounded-xl"
                            data-testid="button-edit-profile"
                          >
                            <Settings className="w-4 h-4 mr-2" />{" "}
                            {t("editProfile")}
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="sm:max-w-[500px] rounded-3xl overflow-y-auto max-h-[90vh]">
                          <DialogHeader>
                            <DialogTitle className="text-2xl font-display">
                              {t("editProfileTitle")}
                            </DialogTitle>
                          </DialogHeader>
                          <form
                            onSubmit={form.handleSubmit(onUpdateProfile)}
                            className="space-y-4 py-4"
                          >
                            <div className="grid grid-cols-2 gap-4">
                              <div className="space-y-2">
                                <Label>{t("firstName")}</Label>
                                <Input
                                  {...form.register("firstName")}
                                  className="rounded-xl"
                                  data-testid="input-first-name"
                                />
                              </div>
                              <div className="space-y-2">
                                <Label>{t("lastName")}</Label>
                                <Input
                                  {...form.register("lastName")}
                                  className="rounded-xl"
                                  data-testid="input-last-name"
                                />
                              </div>
                            </div>

                            <div className="grid grid-cols-1 gap-4">
                              <div className="space-y-1">
                                <ImageUploadField
                                  label={t("profileImageUrl")}
                                  value={form.watch("profileImageUrl")}
                                  onChange={(val) =>
                                    form.setValue("profileImageUrl", val)
                                  }
                                  aspect={1}
                                  testId="input-profile-image"
                                />
                                <p className="text-[11px] text-muted-foreground">
                                  {t("profileImageHint")}
                                </p>
                              </div>
                              <div className="space-y-1">
                                <ImageUploadField
                                  label={t("headerImageUrl")}
                                  value={form.watch("headerImageUrl")}
                                  onChange={(val) =>
                                    form.setValue("headerImageUrl", val)
                                  }
                                  aspect={3 / 1}
                                  testId="input-header-image"
                                />
                                <p className="text-[11px] text-muted-foreground">
                                  {t("headerImageHint")}
                                </p>
                              </div>
                            </div>

                            <div className="space-y-2">
                              <Label>{t("bio")}</Label>
                              <Textarea
                                {...form.register("bio")}
                                className="rounded-xl min-h-[100px]"
                                data-testid="input-bio"
                              />
                            </div>
                            <div className="flex items-center space-x-2 p-4 bg-muted/30 rounded-2xl">
                              <Checkbox
                                id="isArtist"
                                checked={form.watch("isArtist")}
                                onCheckedChange={(checked) =>
                                  form.setValue("isArtist", !!checked)
                                }
                                data-testid="checkbox-is-artist"
                              />
                              <div className="flex-1 flex items-center justify-between gap-2">
                                <Label
                                  htmlFor="isArtist"
                                  className="font-medium cursor-pointer"
                                >
                                  {t("iAmAnArtist")}
                                </Label>
                                {currentUser?.phoneVerified && (
                                  <span
                                    className="flex items-center gap-1 text-xs text-green-600 dark:text-green-400 font-medium"
                                    data-testid="badge-phone-verified"
                                  >
                                    <Check className="w-3 h-3" />{" "}
                                    {t("phoneVerifiedBadge")}
                                  </span>
                                )}
                              </div>
                            </div>
                            {form.watch("isArtist") && (
                              <>
                                <div className="space-y-2">
                                  <Label>{t("minCommissionBudget")}</Label>
                                  <Input
                                    type="number"
                                    {...form.register("minCommissionPrice", {
                                      valueAsNumber: true,
                                    })}
                                    className="rounded-xl"
                                    data-testid="input-min-price"
                                  />
                                </div>
                                <div className="space-y-2">
                                  <Label>{t("paymentInfoLabel")}</Label>
                                  <Textarea
                                    {...form.register("paymentInfo")}
                                    placeholder={t("paymentInfoPlaceholder")}
                                    className="rounded-xl min-h-[80px]"
                                    data-testid="input-payment-info"
                                  />
                                  <p className="text-[11px] text-muted-foreground">
                                    {t("paymentInfoHint")}
                                  </p>
                                </div>
                              </>
                            )}

                            {/* Handle field */}
                            <div className="space-y-2">
                              <Label className="flex items-center gap-1">
                                <AtSign className="w-3.5 h-3.5 text-muted-foreground" />
                                {t("handleLabel")}
                              </Label>
                              <div className="flex gap-2">
                                <div className="relative flex-1">
                                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm select-none">
                                    @
                                  </span>
                                  <Input
                                    value={handleInput}
                                    onChange={(e) => {
                                      const v = e.target.value.replace(
                                        /[^a-zA-Z0-9_]/g,
                                        "",
                                      );
                                      setHandleInput(v);
                                      checkHandle(v);
                                    }}
                                    className="rounded-xl pl-7"
                                    maxLength={20}
                                    placeholder="yourhandle"
                                    data-testid="input-handle"
                                  />
                                </div>
                                <Button
                                  type="button"
                                  variant="outline"
                                  className="rounded-xl shrink-0"
                                  disabled={
                                    handleStatus !== "available" ||
                                    updateProfile.isPending
                                  }
                                  onClick={saveHandle}
                                  data-testid="button-save-handle"
                                >
                                  {updateProfile.isPending ? (
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                  ) : (
                                    "Save"
                                  )}
                                </Button>
                              </div>
                              <p
                                className={`text-xs ${
                                  handleStatus === "available"
                                    ? "text-green-600 dark:text-green-400"
                                    : handleStatus === "taken" ||
                                        handleStatus === "reserved"
                                      ? "text-red-500"
                                      : handleStatus === "invalid"
                                        ? "text-orange-500"
                                        : "text-muted-foreground"
                                }`}
                              >
                                {handleStatus === "checking" && "Checking…"}
                                {handleStatus === "available" && "✓ Available"}
                                {handleStatus === "taken" && "✗ Already taken"}
                                {handleStatus === "reserved" &&
                                  "✗ That handle is reserved"}
                                {handleStatus === "invalid" &&
                                  "✗ 3–20 characters, letters, numbers and _ only"}
                                {handleStatus === "unchanged" &&
                                  `Current handle: @${currentUser?.username}`}
                                {handleStatus === "idle" &&
                                  currentUser?.username &&
                                  `Current: @${currentUser.username}`}
                              </p>
                            </div>

                            <Button
                              type="submit"
                              className="w-full rounded-xl h-12 mt-4"
                              disabled={updateProfile.isPending}
                              data-testid="button-save-profile"
                            >
                              {updateProfile.isPending ? (
                                <Loader2 className="w-4 h-4 animate-spin mr-2" />
                              ) : (
                                <Check className="w-4 h-4 mr-2" />
                              )}
                              {t("saveChanges")}
                            </Button>
                          </form>
                        </DialogContent>
                      </Dialog>
                      <Button
                        variant="ghost"
                        className="rounded-xl text-red-500 hover:text-red-600 hover:bg-red-50"
                        onClick={() => logout()}
                        data-testid="button-logout"
                      >
                        <LogOut className="w-4 h-4 mr-2" /> {t("logout")}
                      </Button>
                    </>
                  ) : (
                    <div className="flex flex-wrap gap-3 justify-center sm:justify-end">
                      <Button
                        className={`rounded-xl inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm font-medium focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 hover-elevate active-elevate-2 border border-primary-border min-h-9 px-4 py-2 ${
                          followStatus?.isFollowing
                            ? "bg-white text-black hover:bg-gray-100"
                            : "bg-black text-white hover:bg-black/90"
                        }`}
                        onClick={() => {
                          if (requireAuth()) {
                            followMutation.mutate();
                          }
                        }}
                        disabled={followMutation.isPending}
                        data-testid="button-follow"
                      >
                        {followMutation.isPending ? (
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        ) : followStatus?.isFollowing ? (
                          <UserCheck className="w-4 h-4 mr-2" />
                        ) : (
                          <UserPlus className="w-4 h-4 mr-2" />
                        )}
                        {followStatus?.isFollowing
                          ? t("following")
                          : t("follow")}
                      </Button>
                      {user.isArtist && (
                        <RequestCommissionDialog artist={user as any} />
                      )}
                    </div>
                  )}
                </div>
              </div>

              {user.bio && (
                <p className="mt-4 max-w-2xl text-foreground/80">{user.bio}</p>
              )}

              <div className="flex items-center gap-6 mt-6 justify-center sm:justify-start">
                <button
                  onClick={() => setFollowListMode("followers")}
                  className="text-center hover:text-primary transition-colors group"
                  data-testid="button-followers-count"
                >
                  <p className="font-bold text-lg group-hover:text-primary">
                    {currentFollowStatus?.followersCount ?? 0}
                  </p>
                  <p className="text-xs text-muted-foreground uppercase tracking-wider">
                    {t("followers")}
                  </p>
                </button>
                <button
                  onClick={() => setFollowListMode("following")}
                  className="text-center hover:text-primary transition-colors group"
                  data-testid="button-following-count"
                >
                  <p className="font-bold text-lg group-hover:text-primary">
                    {currentFollowStatus?.followingCount ?? 0}
                  </p>
                  <p className="text-xs text-muted-foreground uppercase tracking-wider">
                    {t("following")}
                  </p>
                </button>
                <div className="text-center">
                  <p className="font-bold text-lg">{myPosts.length}</p>
                  <p className="text-xs text-muted-foreground uppercase tracking-wider">
                    {t("works")}
                  </p>
                </div>
              </div>

              {followListMode && (
                <FollowListModal
                  open
                  userId={user.id}
                  mode={followListMode}
                  onClose={() => setFollowListMode(null)}
                />
              )}
            </div>
          </div>
        </div>
      </div>
      <div className="space-y-6">
        <h2 className="text-2xl font-display font-bold flex items-center gap-2">
          <ImageIcon className="w-6 h-6 text-primary" />
          {user.isArtist ? t("portfolio") : t("collection")}
        </h2>

        {/* Magnum Opus hero section */}
        {(() => {
          const magnumPost = user.magnumOpusPostId
            ? myPosts.find((p) => p.id === user.magnumOpusPostId)
            : null;
          if (!magnumPost) return null;
          return (
            <div
              className="relative rounded-3xl border border-primary/30 overflow-hidden bg-card shadow-lg"
              data-testid="magnum-opus-section"
            >
              <div className="absolute top-4 left-4 z-10 flex items-center gap-1.5 bg-primary text-primary-foreground text-xs font-bold px-3 py-1.5 rounded-full shadow-md">
                <Star className="w-3.5 h-3.5 fill-current" />
                {t("magnumOpus")}
              </div>
              {isOwnProfile && (
                <button
                  className="absolute top-4 right-4 z-10 flex items-center gap-1 bg-background/80 backdrop-blur-sm text-foreground text-xs font-medium px-3 py-1.5 rounded-full shadow border border-border hover:bg-destructive hover:text-destructive-foreground transition-colors"
                  onClick={() => magnumOpusMutation.mutate(null)}
                  disabled={magnumOpusMutation.isPending}
                  data-testid="button-unpin-magnum-opus"
                >
                  <PinOff className="w-3.5 h-3.5" />
                  {t("unpinMagnumOpus")}
                </button>
              )}
              <img
                src={magnumPost.imageUrl}
                alt={magnumPost.content}
                className="w-full max-h-[70vh] object-cover"
              />
              <div className="p-5">
                <p className="text-sm text-muted-foreground mb-1 font-medium uppercase tracking-widest">
                  {t("magnumOpusSubtitle")}
                </p>
                <p className="text-foreground text-base leading-relaxed line-clamp-3">
                  {magnumPost.content}
                </p>
              </div>
            </div>
          );
        })()}

        {myPosts.length === 0 ? (
          <div className="text-center py-20 bg-muted/30 rounded-3xl border border-dashed border-border">
            <h3 className="text-xl font-semibold mb-2">
              {t("nothingToShowYet")}
            </h3>
            <p className="text-muted-foreground">{t("uploadArtworks")}</p>
          </div>
        ) : (
          <div className="columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6">
            {myPosts.map((post) => (
              <div key={post.id} className="relative break-inside-avoid group">
                <PostCard post={post} />
                {isOwnProfile && (
                  <button
                    className={`absolute top-3 right-3 z-10 flex items-center gap-1 text-xs font-medium px-2.5 py-1.5 rounded-full shadow border transition-all duration-150
                      ${
                        user.magnumOpusPostId === post.id
                          ? "bg-primary text-primary-foreground border-primary opacity-100"
                          : "bg-background/80 backdrop-blur-sm text-foreground border-border opacity-0 group-hover:opacity-100"
                      }`}
                    onClick={() =>
                      user.magnumOpusPostId === post.id
                        ? magnumOpusMutation.mutate(null)
                        : magnumOpusMutation.mutate(post.id)
                    }
                    disabled={magnumOpusMutation.isPending}
                    data-testid={`button-pin-post-${post.id}`}
                  >
                    {user.magnumOpusPostId === post.id ? (
                      <>
                        <Star className="w-3 h-3 fill-current" />
                        {t("magnumOpus")}
                      </>
                    ) : (
                      <>
                        <Pin className="w-3 h-3" />
                        {t("pinAsMagnumOpus")}
                      </>
                    )}
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
      {!user.isArtist && artists && artists.length > 0 && (
        <div className="mt-16 space-y-6">
          <h2 className="text-2xl font-display font-bold">
            {t("featuredArtists")}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {artists
              .filter((a) => a.id !== user.id && a.id !== currentUser?.id)
              .slice(0, 3)
              .map((artist) => (
                <div
                  key={artist.id}
                  className="bg-card p-6 rounded-3xl border border-border/50 text-center flex flex-col items-center gap-4"
                >
                  <Avatar className="w-20 h-20">
                    <AvatarImage src={artist.profileImageUrl || ""} />
                    <AvatarFallback>
                      {artist.firstName?.[0] || "A"}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <h3 className="font-bold">
                      {artist.firstName || t("artist")}
                    </h3>
                    <p className="text-sm text-muted-foreground line-clamp-2 mt-2">
                      {artist.bio || t("digitalCreator")}
                    </p>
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
