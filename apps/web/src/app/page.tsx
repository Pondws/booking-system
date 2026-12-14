import { AuthStatus } from "@/features/auth/auth-status";
import { HealthCard } from "@/features/health/health-card";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 p-6">
      <h1 className="text-2xl font-bold">Booking System</h1>
      <AuthStatus />
      <HealthCard />
    </main>
  );
}