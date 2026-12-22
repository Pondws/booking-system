"use client";

import { ChevronDown } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { errorMessage } from "@/lib/api-client";
import { useSetServiceStatus } from "./queries";
import { cn } from "@/lib/utils";

type Status = "ACTIVE" | "INACTIVE";
const LABEL: Record<Status, string> = {
  ACTIVE: "เปิดให้จอง",
  INACTIVE: "ปิดชั่วคราว",
};

type Props = { id: string; name: string; status: Status };

export function ServiceStatusMenu({ id, name, status }: Props) {
  const setStatus = useSetServiceStatus();

  function change(next: Status, withUndo: boolean) {
    if (next === status && withUndo) return;
    const prev = status;
    setStatus.mutate(
      { id, status: next },
      {
        onSuccess: () => {
          if (!withUndo) return;
          toast(
            next === "ACTIVE"
              ? `เปิดให้จอง "${name}" แล้ว`
              : `ปิด "${name}" ชั่วคราวแล้ว`,
            {
              action: { label: "เลิกทำ", onClick: () => change(prev, false) },
            },
          );
        },
        onError: (err) => toast.error(errorMessage(err)),
      },
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="outline"
            disabled={setStatus.isPending}
            aria-label={`สถานะของ ${name}: ${LABEL[status]} (กดเพื่อเปลี่ยน)`}
            className={cn(
              "gap-1.5 rounded-md",
              status === "ACTIVE"
                ? "border-success text-success hover:text-success"
                : "border-muted-foreground/40 text-muted-foreground",
            )}
          />
        }
      >
        <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
        {LABEL[status]}
        <ChevronDown className="size-3.5 opacity-60" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        <DropdownMenuRadioGroup
          value={status}
          onValueChange={(v) => change(v as Status, true)}
        >
          <DropdownMenuRadioItem value="ACTIVE">
            {LABEL.ACTIVE}
          </DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="INACTIVE">
            {LABEL.INACTIVE}
          </DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
