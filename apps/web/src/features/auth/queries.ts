import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  publicUserSchema,
  type LoginInput,
  type RegisterInput,
} from "@booking/shared";
import { apiGet, apiPost, apiPostVoid, ApiError } from "@/lib/api-client";

export const authKeys = { me: ["auth", "me"] as const };

export function useMe() {
  return useQuery({
    queryKey: authKeys.me,
    queryFn: async () => {
      try {
        return await apiGet("/auth/me", publicUserSchema);
      } catch (e) {
        if (e instanceof ApiError && e.status === 401) return null;
        throw e;
      }
    },
    staleTime: 60_000,
  });
}

export function useLogin() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: LoginInput) =>
      apiPost("/auth/login", input, publicUserSchema),
    onSuccess: (user) => qc.setQueryData(authKeys.me, user),
  });
}

export function useRegister() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: RegisterInput) => {
      await apiPost("/auth/register", input, publicUserSchema);
      return apiPost(
        "/auth/login",
        { email: input.email, password: input.password },
        publicUserSchema,
      );
    },
    onSuccess: (user) => qc.setQueryData(authKeys.me, user),
  });
}

export function useLogout() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => apiPostVoid("/auth/logout"),
    onSettled: () => {
      qc.clear();
      qc.setQueryData(authKeys.me, null);
    },
  });
}

export function safeNext(next: string | null): string {
  if (
    !next ||
    !next.startsWith("/") ||
    next.startsWith("//") ||
    next.startsWith("/\\")
  )
    return "/";
  return next;
}
