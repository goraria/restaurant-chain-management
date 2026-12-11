"use client";
import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@gorth-com/primitive/cores/tanstack/query";
import { fetcher } from "@/utils/fetcher";
import { useAuth } from "@/hooks/use-auth";
export interface DomainRow {
  [key: string]: unknown;
  id?: string;
  version?: number;
}
export interface DomainPage {
  data: DomainRow[];
  total?: number;
  pagination?: { total: number };
}
export function useRestaurantQuery<T>(
  url: string,
  query: Record<string, unknown> = {},
  options: { enabled?: boolean; public?: boolean; raw?: boolean } = {},
) {
  const auth = useAuth();
  return useQuery<T>({
    queryKey: [
      "restaurant-domain",
      options.public ? "public" : auth.account?.id,
      url,
      query,
    ],
    queryFn: () =>
      fetcher<T>({
        url,
        query,
        auth: !options.public,
        unwrapData: !options.raw,
      }),
    enabled:
      options.enabled !== false && (options.public || auth.authenticated),
    staleTime: 15000,
    retry: false,
  });
}
export function useRestaurantMutation() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (p: {
      url: string;
      method?: "POST" | "PUT" | "PATCH" | "DELETE";
      body?: unknown;
    }) =>
      fetcher<unknown>({
        ...p,
        method: p.method ?? "POST",
        toast: { error: (e) => e.message },
      }),
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: ["restaurant-domain"] });
      await client.invalidateQueries({ queryKey: ["restaurant"] });
    },
  });
}
