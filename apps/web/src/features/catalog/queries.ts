import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { serviceSchema } from "@booking/shared";
import { apiGet, apiPatch } from "@/lib/api-client";
import z from "zod";

type Service = z.output<typeof serviceSchema>;
type SetStatusInput = { id: string; status: Service["status"] };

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

export function useSetServiceStatus() {
  const qc = useQueryClient()

  return useMutation({
    mutationFn: ({ id, status }: SetStatusInput) =>
      apiPatch(`/shop/services/${encodeURIComponent(id)}`, { status }, serviceSchema),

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
  })
}