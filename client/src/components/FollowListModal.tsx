import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "wouter";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Loader2, UserCheck, UserPlus } from "lucide-react";
import { useLanguage } from "@/lib/i18n";
import { useAuth } from "@/hooks/use-auth";
import { apiRequest } from "@/lib/queryClient";

interface FollowListModalProps {
  open: boolean;
  onClose: () => void;
  userId: string;
  mode: "followers" | "following";
}

interface UserWithFollowStatus {
  id: string;
  username?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  profileImageUrl?: string;
  bio?: string;
  isFollowing: boolean;
}

export function FollowListModal({ open, onClose, userId, mode }: FollowListModalProps) {
  const { t } = useLanguage();
  const { user: currentUser } = useAuth();
  const queryClient = useQueryClient();

  const queryKey = [`/api/users/${userId}/${mode}`];

  const { data: list, isLoading } = useQuery<UserWithFollowStatus[]>({
    queryKey,
    enabled: open,
  });

  const toggleFollow = useMutation({
    mutationFn: (targetId: string) =>
      apiRequest("POST", `/api/users/${targetId}/follow`),
    onSuccess: (_data, targetId) => {
      queryClient.invalidateQueries({ queryKey });
      queryClient.invalidateQueries({ queryKey: ["/api/users", userId, "follow-status"] });
      queryClient.invalidateQueries({ queryKey: ["/api/users", targetId, "follow-status"] });
    },
  });

  const title = mode === "followers" ? t('followers') : t('following');

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) onClose(); }}>
      <DialogContent className="sm:max-w-md rounded-3xl p-0 overflow-hidden">
        <DialogHeader className="px-6 pt-6 pb-4 border-b border-border/50">
          <DialogTitle className="font-display text-xl">{title}</DialogTitle>
        </DialogHeader>

        <div className="overflow-y-auto max-h-[60vh]">
          {isLoading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="w-6 h-6 animate-spin text-primary" />
            </div>
          ) : !list || list.length === 0 ? (
            <p className="text-center text-muted-foreground py-12">{t('noUsersYet')}</p>
          ) : (
            <div className="divide-y divide-border/50">
              {list.map((u) => {
                const isOwnAccount = u.id === currentUser?.id;
                const displayName = u.firstName
                  ? `${u.firstName} ${u.lastName || ""}`.trim()
                  : u.email?.split("@")[0];

                return (
                  <div key={u.id} className="flex items-center gap-3 px-6 py-4 hover:bg-muted/30 transition-colors">
                    <Link
                      href={u.username ? `/${u.username}` : `/profile?userId=${u.id}`}
                      onClick={onClose}
                      className="flex items-center gap-3 flex-1 min-w-0 group"
                    >
                      <Avatar className="w-11 h-11 shrink-0 transition-transform group-hover:scale-105">
                        <AvatarImage src={u.profileImageUrl || ""} />
                        <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                          {displayName?.[0]?.toUpperCase() || "U"}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <p className="font-semibold truncate group-hover:text-primary transition-colors">{displayName}</p>
                        {u.bio && <p className="text-xs text-muted-foreground truncate">{u.bio}</p>}
                      </div>
                    </Link>

                    {!isOwnAccount && (
                      <Button
                        variant={u.isFollowing ? "outline" : "default"}
                        size="sm"
                        className="rounded-xl shrink-0"
                        disabled={toggleFollow.isPending}
                        onClick={() => toggleFollow.mutate(u.id)}
                      >
                        {toggleFollow.isPending && toggleFollow.variables === u.id ? (
                          <Loader2 className="w-3 h-3 animate-spin" />
                        ) : u.isFollowing ? (
                          <><UserCheck className="w-3 h-3 mr-1" />{t('following')}</>
                        ) : (
                          <><UserPlus className="w-3 h-3 mr-1" />{t('follow')}</>
                        )}
                      </Button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
