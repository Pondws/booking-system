"use client";

import { CalendarClock, Check, ImageIcon, Scissors } from "lucide-react";
import type { PublicService } from "@booking/shared";

import { ErrorState } from "@/components/error-state";
import { Navbar } from "@/components/navbar";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ApiError } from "@/lib/api-client";
import { formatBaht, formatDuration } from "@/lib/format";

import { usePublicServices, useShop } from "./queries";

function isNotFound(error: unknown) {
  return error instanceof ApiError && error.status === 404;
}

export function ShopView({ slug }: { slug: string }) {
  const shop = useShop(slug);
  const services = usePublicServices(slug);

  return (
    <>
      <Navbar
        brandName={shop.data?.name}
        brandHref={`/shops/${encodeURIComponent(slug)}`}
        brandIcon={<Scissors className="size-4" aria-hidden="true" />}
      />

      {isNotFound(shop.error) ? (
        <div className="flex flex-col items-center gap-2 py-24 text-center">
          <h1 className="text-xl font-semibold">ไม่พบร้านนี้</h1>
          <p className="text-sm text-muted-foreground">
            ลิงก์อาจไม่ถูกต้อง หรือร้านปิดให้บริการแล้ว
          </p>
        </div>
      ) : shop.error ? (
        <div className="container py-10">
          <ErrorState error={shop.error} onRetry={() => shop.refetch()} />
        </div>
      ) : (
        <>
          <section
            aria-labelledby="shop-name"
            className="container grid items-center gap-6 pt-6 md:grid-cols-2 md:gap-12"
          >
            <div className="max-md:order-2">
              <p className="text-sm text-muted-foreground">ร้านตัดผม</p>
              {shop.isPending ? (
                <Skeleton className="mt-1 h-12 w-64" />
              ) : (
                <h1
                  id="shop-name"
                  className="mt-1 text-3xl font-bold tracking-tight sm:text-4xl"
                >
                  {shop.data.name}
                </h1>
              )}
              <a
                href="#services"
                className={buttonVariants({ size: "lg", className: "mt-6" })}
              >
                ดูบริการ
              </a>
            </div>
            <ImagePlaceholder />
          </section>

          <nav
            aria-label="ในหน้านี้"
            className="container sticky top-16 z-10 mt-8 border-b bg-background"
          >
            <div className="flex gap-6 overflow-x-auto">
              <a
                href="#services"
                className="flex h-12 shrink-0 items-center font-semibold text-muted-foreground hover:text-foreground"
              >
                บริการ
              </a>
              <a
                href="#info"
                className="flex h-12 shrink-0 items-center font-semibold text-muted-foreground hover:text-foreground"
              >
                ข้อมูลร้าน
              </a>
            </div>
          </nav>

          <div className="container grid gap-x-14 pb-16 lg:grid-cols-3">
            <section
              id="services"
              aria-labelledby="svc-h"
              className="min-w-0 scroll-mt-32 pt-8 lg:col-span-2"
            >
              <h2 id="svc-h" className="text-2xl font-bold">
                บริการ
              </h2>

              {services.isPending && <ServiceRowsSkeleton />}

              {services.error && !isNotFound(services.error) && (
                <div className="pt-4">
                  <ErrorState
                    error={services.error}
                    onRetry={() => services.refetch()}
                  />
                </div>
              )}

              {services.data?.length === 0 && (
                <p className="py-10 text-center text-muted-foreground">
                  ร้านยังไม่มีบริการที่เปิดให้จอง
                </p>
              )}

              {!!services.data?.length && (
                <>
                  <div className="divide-y">
                    {services.data.map((s) => (
                      <ServiceRow key={s.id} service={s} />
                    ))}
                  </div>
                  <p
                    id="book-soon"
                    className="pt-2 text-sm text-muted-foreground"
                  >
                    การจองออนไลน์จะเปิดเร็วๆ นี้
                  </p>
                </>
              )}
            </section>

            <aside
              id="info"
              aria-labelledby="info-h"
              className="scroll-mt-32 pt-10 lg:pt-8"
            >
              <h2 id="info-h" className="text-2xl font-bold">
                ข้อมูลร้าน
              </h2>
              <p className="mt-3 flex gap-2">
                <Check
                  className="mt-0.5 size-4 shrink-0 text-success"
                  aria-hidden="true"
                />
                ชำระเงินที่ร้าน
              </p>
              {/* F3: ที่ตั้ง + เวลาทำการ */}
            </aside>
          </div>
        </>
      )}
    </>
  );
}

function ImagePlaceholder() {
  return (
    <div
      aria-hidden="true"
      className="flex h-56 items-center justify-center rounded-xl bg-muted text-muted-foreground sm:h-72"
    >
      <ImageIcon className="size-10" />
    </div>
  );
}

function ServiceRow({ service: s }: { service: PublicService }) {
  return (
    <article className="grid gap-4 py-5 sm:grid-cols-3 sm:items-center">
      <div className="min-w-0 sm:col-span-2">
        <h3 className="text-lg font-semibold leading-snug">{s.name}</h3>
        <p className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm tabular-nums">
          <span className="text-base font-semibold">{formatBaht(s.price)}</span>
          <span className="text-muted-foreground">
            {formatDuration(s.durationMin)}
          </span>
        </p>
      </div>
      {/* F4: เปลี่ยนเป็นปุ่มเวลาว่าง 3 ช่วง */}
      <Button
        variant="outline"
        size="lg"
        disabled
        aria-describedby="book-soon"
        className="w-full"
      >
        <CalendarClock aria-hidden="true" />
        ดูเวลาว่าง
      </Button>
    </article>
  );
}

function ServiceRowsSkeleton() {
  return (
    <div className="divide-y">
      {[0, 1, 2].map((i) => (
        <div key={i} className="grid gap-4 py-5 sm:grid-cols-3 sm:items-center">
          <div className="flex flex-col gap-2 sm:col-span-2">
            <Skeleton className="h-5 w-40" />
            <Skeleton className="h-4 w-28" />
          </div>
          <Skeleton className="h-10 w-full" />
        </div>
      ))}
    </div>
  );
}

export function ShopSkeleton() {
  return (
    <div aria-busy="true" aria-label="กำลังโหลดร้าน">
      <div className="h-16 border-b" />
      <div className="container grid items-center gap-6 pt-6 md:grid-cols-2 md:gap-12">
        <div className="flex flex-col gap-3 max-md:order-2">
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-12 w-64" />
          <Skeleton className="mt-3 h-10 w-32" />
        </div>
        <Skeleton className="h-56 rounded-xl sm:h-72" />
      </div>
      <div className="container pt-16">
        <ServiceRowsSkeleton />
      </div>
    </div>
  );
}
