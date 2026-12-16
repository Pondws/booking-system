import { useQuery } from "@tanstack/react-query";
import { serviceSchema } from "@booking/shared";
import { apiGet } from "@/lib/api-client";

export const catalogKeys = {
  all: ["catalog"] as const,
  shop: () => [...catalogKeys.all, "shop"] as const,
  public: () => [...catalogKeys.all, "public"] as const,
};

export function useShopServices() {
  return useQuery({
    queryKey: catalogKeys.shop(),
    queryFn: () => apiGet("/shop/services", serviceSchema.array()),
  });
}