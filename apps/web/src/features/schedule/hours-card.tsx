"use client";

import type { PublicHours } from "@booking/shared";
import { ErrorState } from "@/components/error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { WEEKDAYS, WEEKDAY_TH, formatMin, weekdayIn } from "@/lib/time";
import { usePublicHours } from "./queries";

export function HoursCard({ slug }: { slug: string }) {
  const { data, error, refetch } = usePublicHours(slug);

  return (
    <section aria-labelledby="hours-h" className="mt-6">
      <h3 id="hours-h" className="font-semibold">
        เวลาทำการ
      </h3>
      <div className="mt-3">
        {data ? (
          <HoursTable {...data} />
        ) : error ? (
          <ErrorState error={error} onRetry={() => refetch()} />
        ) : (
          <Skeleton className="h-64 w-full rounded-xl" />
        )}
      </div>
    </section>
  );
}

function HoursTable({ hours, timezone }: PublicHours) {
  if (hours.length === 0) {
    return <p className="text-sm text-muted-foreground">ร้านยังไม่ได้ระบุเวลาทำการ</p>;
  }

  const today = weekdayIn(timezone);

  return (
    <dl className="divide-y rounded-xl border text-sm">
      {WEEKDAYS.map((weekday) => {
        const ranges = hours.filter((h) => h.weekday === weekday);
        const isToday = weekday === today;
        return (
          <div
            key={weekday}
            className={`flex justify-between gap-4 px-4 py-2.5 ${isToday ? "font-semibold" : ""}`}
          >
            <dt>
              {WEEKDAY_TH[weekday]}
              {isToday && " (วันนี้)"}
            </dt>
            <dd className="text-right tabular-nums">
              {ranges.length === 0 ? (
                <span className="text-muted-foreground">ปิด</span>
              ) : (
                ranges.map((r) => (
                  <div key={r.openMin}>
                    {formatMin(r.openMin)}–{formatMin(r.closeMin)}
                  </div>
                ))
              )}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}
