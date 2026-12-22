import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  serviceSchema,
  type Service,
  type CreateServiceInput,
  type UpdateServiceInput,
  type ServiceStatus,
  publicServiceSchema,
} from "@booking/shared";
import { apiGet, apiPost, apiPatch } from "@/lib/api-client";

const paths = {
  publicServices: (slug: string) => `/shops/${encodeURIComponent(slug)}/services`,
  shopServices: "/shop/services",
  shopService: (id: string) => `/shop/services/${encodeURIComponent(id)}`,
} as const;

export const catalogKeys = {
  all: ["catalog"] as const,
  shop: () => [...catalogKeys.all, "shop"] as const,
  public: () => [...catalogKeys.all, "public"] as const,
};

export function useShopServices() {
  return useQuery({
    queryKey: catalogKeys.shop(),
    queryFn: () => apiGet(paths.shopServices, serviceSchema.array()),
  });
}

export function useSetServiceStatus() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: ({ id, status }: ServiceStatus) =>
      apiPatch(paths.shopService(id), { status }, serviceSchema),

    onMutate: async ({ id, status }) => {
      await qc.cancelQueries({ queryKey: catalogKeys.shop() });
      const prev = qc.getQueryData<Service[]>(catalogKeys.shop());
      qc.setQueryData<Service[]>(catalogKeys.shop(), (old) =>
        old?.map((s) => (s.id === id ? { ...s, status } : s)),
      );
      return { prev };
    },

    onError: (_err, _vars, ctx) => {
      if (ctx?.prev) qc.setQueryData(catalogKeys.shop(), ctx.prev);
    },

    onSettled: () => qc.invalidateQueries({ queryKey: catalogKeys.all }),
  });
}

export function useCreateService() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: CreateServiceInput) => apiPost(paths.shopServices, body, serviceSchema),
    onSuccess: () => qc.invalidateQueries({ queryKey: catalogKeys.all }),
  });
}

export function useUpdateService() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: UpdateServiceInput }) =>
      apiPatch(paths.shopService(id), body, serviceSchema),
    onSuccess: () => qc.invalidateQueries({ queryKey: catalogKeys.all }),
  });
}

export function usePublicServices(slug: string) {
  return useQuery({
    queryKey: [...catalogKeys.public(), slug],
    queryFn: () => apiGet(paths.publicServices(slug), publicServiceSchema.array()),
  });
}
