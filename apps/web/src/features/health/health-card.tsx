"use client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ApiError } from "@/lib/api-client";
import { useHealth } from "./queries";
import { formatTimeWithSeconds } from "@/lib/format";

export function HealthCard() {
  const { data, error, isPending, isFetching, refetch } = useHealth();

  let label = "กำลังเช็ก…";
  let detail = "รอคำตอบจาก API";
  let variant: "default" | "secondary" | "destructive" = "secondary";

  if (error instanceof ApiError && error.status === 503) {
    label = "database ไม่พร้อม";
    detail = "API ทำงานอยู่ แต่ต่อ database ไม่ได้";
    variant = "destructive";
  } else if (error) {
    label = "ต่อ API ไม่ได้";
    detail = "เช็กว่า API รันอยู่ และตั้ง CORS ถูก";
    variant = "destructive";
  } else if (data) {
    label = "พร้อมใช้งาน";
    detail = `API และ database ตอบปกติ · เช็กล่าสุด ${formatTimeWithSeconds(data.time)}`;
    variant = "default";
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>สถานะระบบ</CardTitle>
        <Badge variant={variant}>{label}</Badge>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <p className="text-sm text-muted-foreground">{detail}</p>
        <Button onClick={() => refetch()} disabled={isFetching || isPending}>
          {isFetching ? "กำลังเช็ก…" : "เช็กอีกครั้ง"}
        </Button>
      </CardContent>
    </Card>
  );
}
