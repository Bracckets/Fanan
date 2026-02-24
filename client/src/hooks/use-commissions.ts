import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { Commission, User, InsertCommission } from "@shared/schema";

export type CommissionWithUsers = Commission & { client: User; artist: User };

export function useCommissions() {
  return useQuery<CommissionWithUsers[]>({
    queryKey: ["/api/commissions"],
    queryFn: async () => {
      const res = await fetch("/api/commissions", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch commissions");
      return res.json();
    },
  });
}

export function useCreateCommission() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: InsertCommission) => {
      const res = await fetch("/api/commissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to create commission");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/commissions"] });
    },
  });
}

export function useUpdateCommissionStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status }: { id: number; status: "pending" | "accepted" | "rejected" | "completed" }) => {
      const res = await fetch(`/api/commissions/${id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to update status");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/commissions"] });
    },
  });
}
