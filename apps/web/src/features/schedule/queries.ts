import { apiDelete, apiGet, apiPost, apiPut } from "@/lib/api-client";
import {
  businessHourSchema,
  CreateHolidayInput,
  holidaySchema,
  publicHoursSchema,
  PutHoursInput,
} from "@booking/shared";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import z from "zod";

const paths = {
  holidays: "/shop/holidays",
  holiday: (id: string) => `/shop/holidays/${encodeURIComponent(id)}`,
  hours: "/shop/hours",
  publicHours: (slug: string) => `/shops/${encodeURIComponent(slug)}/hours`,
} as const;

export const scheduleKeys = {
  all: ["schedule"] as const,
  holidays: () => [...scheduleKeys.all, "holiday"] as const,
  hours: () => [...scheduleKeys.all, "hours"] as const,
  public: () => [...scheduleKeys.all, "public"] as const,
  publicHours: (slug: string) => [...scheduleKeys.public(), slug, "hours"] as const,
};

const hoursResponse = z.object({ hours: businessHourSchema.array() });

export function useShopHolidays() {
  return useQuery({
    queryKey: scheduleKeys.holidays(),
    queryFn: () => apiGet(paths.holidays, holidaySchema.array()),
  });
}

export function useCreateHoliday() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: CreateHolidayInput) => apiPost(paths.holidays, body, holidaySchema),
    onSettled: () => qc.invalidateQueries({ queryKey: scheduleKeys.holidays() }),
  });
}

export function useDeleteHoliday() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiDelete(paths.holiday(id)),
    onSettled: () => qc.invalidateQueries({ queryKey: scheduleKeys.holidays() }),
  });
}

export function useShopHours() {
  return useQuery({
    queryKey: scheduleKeys.hours(),
    queryFn: () => apiGet(paths.hours, hoursResponse),
  });
}

export function usePutShopHours() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: PutHoursInput) => apiPut(paths.hours, body, hoursResponse),
    onSuccess: (data) => {
      qc.setQueryData(scheduleKeys.hours(), data);
      qc.invalidateQueries({ queryKey: scheduleKeys.public() });
    },
  });
}

export function usePublicHours(slug: string) {
  return useQuery({
    queryKey: scheduleKeys.publicHours(slug),
    queryFn: () => apiGet(paths.publicHours(slug), publicHoursSchema),
  });
}
