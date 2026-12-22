import { useQuery } from "@tanstack/react-query";
import { healthResponseSchema } from "@booking/shared";
import { apiGet } from "@/lib/api-client";

export const healthKeys = { all: ["health"] as const };

export function useHealth() {
  return useQuery({
    queryKey: healthKeys.all,
    queryFn: () => apiGet("/health", healthResponseSchema),
    refetchInterval: 10_000,
  });
}
