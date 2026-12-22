import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  publicShopSchema,
  shopSettingsSchema,
  type UpdateShopSettingsInput,
} from "@booking/shared";
import { apiGet, apiPatch } from "@/lib/api-client";

const paths = {
  publicShop: (slug: string) => `/shops/${encodeURIComponent(slug)}`,
  settings: "/shop/settings",
} as const;

export const shopKeys = {
  all: ["shop"] as const,
  public: (slug: string) => [...shopKeys.all, "public", slug] as const,
  settings: () => [...shopKeys.all, "settings"] as const,
};

export function usePublicShop(slug: string) {
  return useQuery({
    queryKey: shopKeys.public(slug),
    queryFn: () => apiGet(paths.publicShop(slug), publicShopSchema),
  });
}

export function useShopSettings() {
  return useQuery({
    queryKey: shopKeys.settings(),
    queryFn: () => apiGet(paths.settings, shopSettingsSchema),
  });
}

export function useUpdateShopSettings() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: UpdateShopSettingsInput) =>
      apiPatch(paths.settings, body, shopSettingsSchema),
    onSuccess: (data) => qc.setQueryData(shopKeys.settings(), data),
  });
}
