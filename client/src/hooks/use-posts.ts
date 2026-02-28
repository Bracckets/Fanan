import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { Post, User, InsertPost } from "@shared/schema";
import { api } from "@shared/routes";

// Defining locally to avoid import issues if shared/routes is incomplete
export type PostWithUser = Post & { user: User; hasLiked?: boolean };

export function usePosts() {
  return useQuery<PostWithUser[]>({
    queryKey: ["/api/posts"],
    queryFn: async () => {
      const res = await fetch("/api/posts", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch posts");
      return res.json();
    },
  });
}

export function useCreatePost() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: InsertPost) => {
      const res = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to create post");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
    },
  });
}

function patchPostInList(old: PostWithUser[] | undefined, postId: number, patch: Partial<PostWithUser>) {
  return old?.map(p => p.id === postId ? { ...p, ...patch } : p);
}

function patchPostInFeed(old: any, postId: number, patch: Partial<PostWithUser>) {
  if (!old) return old;
  return { ...old, posts: old.posts?.map((p: PostWithUser) => p.id === postId ? { ...p, ...patch } : p) };
}

export function useLikePost() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (postId: number) => {
      const res = await fetch(`/api/posts/${postId}/like`, {
        method: "POST",
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to like post");
      return res.json() as Promise<{ likesCount: number; hasLiked: boolean }>;
    },
    onMutate: async (postId) => {
      await queryClient.cancelQueries({ queryKey: ["/api/posts"] });
      await queryClient.cancelQueries({ queryKey: [api.posts.feed.path] });

      const previousPosts = queryClient.getQueryData<PostWithUser[]>(["/api/posts"]);

      // Optimistic patch — /api/posts list
      if (previousPosts) {
        const target = previousPosts.find(p => p.id === postId);
        if (target) {
          queryClient.setQueryData<PostWithUser[]>(["/api/posts"], old =>
            patchPostInList(old, postId, {
              hasLiked: !target.hasLiked,
              likesCount: target.likesCount + (target.hasLiked ? -1 : 1),
            })
          );
        }
      }

      // Optimistic patch — all feed cache entries
      queryClient.setQueriesData<any>({ queryKey: [api.posts.feed.path] }, (old) => {
        if (!old?.posts) return old;
        const target = old.posts.find((p: PostWithUser) => p.id === postId);
        if (!target) return old;
        return patchPostInFeed(old, postId, {
          hasLiked: !target.hasLiked,
          likesCount: target.likesCount + (target.hasLiked ? -1 : 1),
        });
      });

      return { previousPosts };
    },
    onSuccess: (data, postId) => {
      // Sync exact server values — /api/posts list
      queryClient.setQueryData<PostWithUser[]>(["/api/posts"], old =>
        patchPostInList(old, postId, { likesCount: data.likesCount, hasLiked: data.hasLiked })
      );
      // Sync exact server values — all feed cache entries
      queryClient.setQueriesData<any>({ queryKey: [api.posts.feed.path] }, old =>
        patchPostInFeed(old, postId, { likesCount: data.likesCount, hasLiked: data.hasLiked })
      );
    },
    onError: (_err, _postId, context) => {
      if (context?.previousPosts) {
        queryClient.setQueryData(["/api/posts"], context.previousPosts);
      }
      queryClient.invalidateQueries({ queryKey: [api.posts.feed.path] });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
    },
  });
}
