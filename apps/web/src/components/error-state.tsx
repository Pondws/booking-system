"use client";

import { Button } from "@/components/ui/button";
import { errorMessage } from "@/lib/api-client";

export function ErrorState({
  error,
  onRetry,
}: {
  error: unknown;
  onRetry: () => void;
}) {
  return (
    <div
      role="alert"
      className="flex flex-col items-start gap-3 rounded-xl border p-6"
    >
      <p className="text-sm">{errorMessage(error)}</p>
      <Button variant="outline" onClick={onRetry}>
        ลองอีกครั้ง
      </Button>
    </div>
  );
}
