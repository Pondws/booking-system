"use client";

import { useState, ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/sonner";

export function Providers({ children }: { children: ReactNode }) {
  const [client] = useState(
    () => new QueryClient({
      defaultOptions: {
        queries: { retry: 1, staleTime: 10_000 },
        mutations: { networkMode: "always" }
      },
    }),
  );

  return (
    <QueryClientProvider client={client}>
      <Toaster position="bottom-right" />
      {children}
    </QueryClientProvider>
  );
}