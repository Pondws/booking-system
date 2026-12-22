"use client";

import { useState } from "react";
import { Pencil, Plus } from "lucide-react";
import type { z } from "zod";
import type { serviceSchema } from "@booking/shared";
import { Button } from "@/components/ui/button";
import { ServiceFormDialog } from "./service-form-dialog";

export function AddServiceButton() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <Plus />
        เพิ่มบริการ
      </Button>
      {open && <ServiceFormDialog open onOpenChange={setOpen} />}
    </>
  );
}

export function EditServiceButton({
  service,
}: {
  service: z.output<typeof serviceSchema>;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button
        variant="ghost"
        size="icon"
        aria-label={`แก้ไข ${service.name}`}
        onClick={() => setOpen(true)}
      >
        <Pencil />
      </Button>
      {open && (
        <ServiceFormDialog service={service} open onOpenChange={setOpen} />
      )}
    </>
  );
}
