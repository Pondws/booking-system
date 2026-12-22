"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { HolidayFormDialog } from "./holiday-form-dialog";

export function AddHolidayButton() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <Plus /> เพิ่มวันหยุด
      </Button>
      <HolidayFormDialog open={open} onOpenChange={setOpen} />
    </>
  );
}
