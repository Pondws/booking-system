"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginInputSchema } from "@booking/shared";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { errorMessage } from "@/lib/api-client";
import { safeNext, useLogin } from "@/features/auth/queries";
import { TextField } from "@/components/form/text-field";

export function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const login = useLogin();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(loginInputSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = handleSubmit((data) =>
    login.mutate(data, {
      onSuccess: () => router.replace(safeNext(params.get("next"))),
    }),
  );

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>เข้าสู่ระบบ</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <TextField
              label="อีเมล"
              type="email"
              autoComplete="email"
              error={errors.email && "อีเมลไม่ถูกต้อง"}
              {...register("email")}
            />
          </div>
          <div className="flex flex-col gap-2">
            <TextField
              label="รหัสผ่าน"
              type="password"
              autoComplete="current-password"
              error={errors.password && "กรุณากรอกรหัสผ่าน"}
              {...register("password")}
            />
          </div>
          {login.error && (
            <p role="alert" className="text-sm text-destructive">
              {errorMessage(login.error)}
            </p>
          )}
          <Button type="submit" disabled={login.isPending}>
            {login.isPending ? "กำลังเข้าสู่ระบบ…" : "เข้าสู่ระบบ"}
          </Button>
          <p className="text-sm text-muted-foreground">
            ยังไม่มีบัญชี?{" "}
            <Link href="/register" className="underline">
              สมัครสมาชิก
            </Link>
          </p>
        </form>
      </CardContent>
    </Card>
  );
}
