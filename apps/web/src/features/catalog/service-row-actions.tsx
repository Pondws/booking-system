"use client";

import { MoreHorizontal } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { errorMessage } from "@/lib/api-client";
import { useSetServiceStatus } from "./queries";

type Status = "ACTIVE" | "INACTIVE";
type Props = { id: string; name: string; status: Status };

export function ServiceRowActions({ id, name, status }: Props) {
  const setStatus = useSetServiceStatus();

  function change(next: Status, withUndo: boolean) {
    const prev: Status = next === "ACTIVE" ? "INACTIVE" : "ACTIVE";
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
          <Button variant="ghost" size="icon" aria-label={`จัดการ ${name}`} />
        }
      >
        <MoreHorizontal />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem
          disabled={setStatus.isPending}
          onClick={() =>
            change(status === "ACTIVE" ? "INACTIVE" : "ACTIVE", true)
          }
        >
          {status === "ACTIVE" ? "ปิดชั่วคราว" : "เปิดให้จอง"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
