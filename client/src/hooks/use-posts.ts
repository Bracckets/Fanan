import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { Post, User, InsertPost } from "@shared/schema";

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
      // Optimistic update
      await queryClient.cancelQueries({ queryKey: ["/api/posts"] });
      const previousPosts = queryClient.getQueryData<PostWithUser[]>(["/api/posts"]);
      
      if (previousPosts) {
        queryClient.setQueryData<PostWithUser[]>(["/api/posts"], (old) => 
          old?.map(post => 
            post.id === postId 
              ? { 
                  ...post, 
                  hasLiked: !post.hasLiked, 
                  likesCount: post.likesCount + (post.hasLiked ? -1 : 1) 
                } 
              : post
          )
        );
      }
      return { previousPosts };
    },
    onSuccess: (data, postId) => {
      // Update with actual data from server to ensure sync
      queryClient.setQueryData<PostWithUser[]>(["/api/posts"], (old) => 
        old?.map(post => 
          post.id === postId 
            ? { 
                ...post, 
                likesCount: data.likesCount,
                hasLiked: data.hasLiked
              } 
            : post
        )
      );
    },
    onError: (err, newTodo, context) => {
      if (context?.previousPosts) {
        queryClient.setQueryData(["/api/posts"], context.previousPosts);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
    },
  });
}
