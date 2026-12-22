"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { registerSchema } from "@booking/shared";
import { TextField } from "@/components/form/text-field";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { errorMessage } from "@/lib/api-client";
import { useRegister } from "./queries";

export function RegisterForm() {
  const router = useRouter();
  const registerUser = useRegister();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: "", email: "", password: "" },
  });

  const handleRegister = handleSubmit((data) =>
    registerUser.mutate(data, { onSuccess: () => router.replace("/") }),
  );

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>สมัครสมาชิก</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleRegister} noValidate className="flex flex-col gap-4">
          <TextField
            label="ชื่อ"
            autoComplete="name"
            error={errors.name && "กรุณากรอกชื่อ"}
            {...register("name")}
          />
          <TextField
            label="อีเมล"
            type="email"
            autoComplete="email"
            error={errors.email && "อีเมลไม่ถูกต้อง"}
            {...register("email")}
          />
          <TextField
            label="รหัสผ่าน"
            type="password"
            autoComplete="new-password"
            error={errors.password && "รหัสผ่านต้องมี 8–128 ตัวอักษร"}
            {...register("password")}
          />

          {registerUser.error && (
            <p role="alert" className="text-sm text-destructive">
              {errorMessage(registerUser.error)}
            </p>
          )}
          <Button type="submit" disabled={registerUser.isPending}>
            {registerUser.isPending ? "กำลังสมัคร…" : "สมัครสมาชิก"}
          </Button>
          <p className="text-sm text-muted-foreground">
            มีบัญชีแล้ว?{" "}
            <Link href="/login" className="underline">
              เข้าสู่ระบบ
            </Link>
          </p>
        </form>
      </CardContent>
    </Card>
  );
}
