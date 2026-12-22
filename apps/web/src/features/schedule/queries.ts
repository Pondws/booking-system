import { apiDelete, apiGet, apiPost } from "@/lib/api-client";
import { CreateHolidayInput, holidaySchema } from "@booking/shared";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

const paths = {
  holidays: "/shop/holidays",
  holiday: (id: string) => `/shop/holidays/${encodeURIComponent(id)}`,
} as const;

export const scheduleKeys = {
  all: ["schedule"] as const,
  holidays: () => [...scheduleKeys.all, "holiday"] as const,
};

export function useHolidays() {
  return useQuery({
    queryKey: scheduleKeys.holidays(),
    queryFn: () => apiGet(paths.holidays, holidaySchema.array()),
  });
}

export function useCreateHoliday() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: CreateHolidayInput) =>
      apiPost(paths.holidays, body, holidaySchema),
    onSettled: () =>
      qc.invalidateQueries({ queryKey: scheduleKeys.holidays() }),
  });
}

export function useDeleteHoliday() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiDelete(paths.holiday(id)),
    onSettled: () =>
      qc.invalidateQueries({ queryKey: scheduleKeys.holidays() }),
  });
}
