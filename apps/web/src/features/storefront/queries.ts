import { apiGet } from "@/lib/api-client";
import {
  publicServiceSchema,
  publicShopSchema
} from "@booking/shared";

import { useQuery } from "@tanstack/react-query";
import { catalogKeys } from "../catalog/queries";

const paths = {
  shop: (slug: string) => `/shops/${encodeURIComponent(slug)}`,
  services: (slug: string) => `/shops/${encodeURIComponent(slug)}/services`
} as const;

export const shopKeys = {
  all: ["shops"] as const,
  detail: (slug: string) => [...shopKeys.all, slug] as const,
};

export function useShop(slug: string) {
  return useQuery({
    queryKey: shopKeys.detail(slug),
    queryFn: () => apiGet(paths.shop(slug), publicShopSchema)
  });
}

export function usePublicServices(slug: string) {
  return useQuery({
    queryKey: [...catalogKeys.public(), slug],
    queryFn: () => apiGet(paths.services(slug), publicServiceSchema.array()),
  });
}