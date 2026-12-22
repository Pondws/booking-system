import { apiGet, apiPatch } from "@/lib/api-client";
import { shopSettingsSchema, UpdateShopSettingsInput } from "@booking/shared";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

const path = "/shop/settings";

export const settingsKeys = { all: ["shop", "settings"] as const };

export function useShopSettings() {
  return useQuery({
    queryKey: settingsKeys.all,
    queryFn: () => apiGet(path, shopSettingsSchema),
  });
}

export function useUpdateShopSettings() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: UpdateShopSettingsInput) => apiPatch(path, body, shopSettingsSchema),
    onSuccess: (data) => qc.setQueryData(settingsKeys.all, data),
  });
}
