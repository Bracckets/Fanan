import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { Commission, User, InsertCommission } from "@shared/schema";

export type CommissionWithUsers = Commission & { client: User; artist: User };

async function apiPatch(url: string, body?: object) {
  const res = await fetch(url, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
    credentials: "include",
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: "Request failed" }));
    throw new Error(err.message || "Request failed");
  }
  return res.json();
}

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
      if (!res.ok) {
        const err = await res.json().catch(() => ({ message: "Failed to create commission" }));
        throw new Error(err.message || "Failed to create commission");
      }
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
    mutationFn: async ({ id, status }: { id: number; status: string }) => {
      return apiPatch(`/api/commissions/${id}/status`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/commissions"] });
    },
  });
}

export function usePayCommission() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      return apiPatch(`/api/commissions/${id}/pay`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/commissions"] });
    },
  });
}

export function useUpdateStage() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, stage }: { id: number; stage: string }) => {
      return apiPatch(`/api/commissions/${id}/stage`, { stage });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/commissions"] });
    },
  });
}

export function useDeliverCommission() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, deliveryUrl }: { id: number; deliveryUrl: string }) => {
      return apiPatch(`/api/commissions/${id}/deliver`, { deliveryUrl });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/commissions"] });
    },
  });
}

export function useApproveDelivery() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      return apiPatch(`/api/commissions/${id}/approve`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/commissions"] });
    },
  });
}

export function useRequestRevision() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      return apiPatch(`/api/commissions/${id}/revise`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/commissions"] });
    },
  });
}
