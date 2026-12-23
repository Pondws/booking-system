import axios, { isAxiosError } from "axios";
import type { z } from "zod";

export class ApiError extends Error {
  constructor(
    public status: number,
    public body: unknown,
  ) {
    super(`API error ${status}`);
  }
}

export const http = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  headers: { Accept: "application/json" },
  timeout: 10_000,
  withCredentials: true,
});

function rethrow(err: unknown): never {
  if (isAxiosError(err) && err.response) throw new ApiError(err.response.status, err.response.data);
  throw err;
}

export async function apiGet<S extends z.ZodType>(path: string, schema: S): Promise<z.output<S>> {
  try {
    return schema.parse((await http.get(path)).data);
  } catch (err) {
    rethrow(err);
  }
}

export async function apiPost<S extends z.ZodType>(
  path: string,
  body: unknown,
  schema: S,
): Promise<z.output<S>> {
  try {
    return schema.parse((await http.post(path, body)).data);
  } catch (e) {
    rethrow(e);
  }
}

export async function apiPostVoid(path: string, body?: unknown): Promise<void> {
  try {
    await http.post(path, body);
  } catch (e) {
    rethrow(e);
  }
}

export async function apiPut<S extends z.ZodType>(
  path: string,
  body: unknown,
  schema: S,
): Promise<z.output<S>> {
  try {
    return schema.parse((await http.put(path, body)).data);
  } catch (e) {
    rethrow(e);
  }
}

export async function apiPatch<S extends z.ZodType>(
  path: string,
  body: unknown,
  schema: S,
): Promise<z.output<S>> {
  try {
    return schema.parse((await http.patch(path, body)).data);
  } catch (e) {
    rethrow(e);
  }
}

export async function apiDelete(path: string): Promise<void> {
  try {
    await http.delete(path);
  } catch (e) {
    rethrow(e);
  }
}

export function serverIssues(error: unknown): { path: string; message: string }[] {
  if (!(error instanceof ApiError) || error.status !== 400) return [];
  const raw = (error.body as { message?: unknown } | null)?.message;
  const list = Array.isArray(raw) ? raw : typeof raw === "string" ? [raw] : [];
  return list
    .filter((m): m is string => typeof m === "string")
    .map((m) => {
      const i = m.indexOf(": ");
      return i === -1 ? { path: "", message: m } : { path: m.slice(0, i), message: m.slice(i + 2) };
    });
}

export function errorMessage(err: unknown): string {
  if (err instanceof ApiError) {
    if (err.status === 429) return "ลองบ่อยเกินไป กรุณารอสักครู่แล้วลองใหม่";
    if (err.status === 401 || err.status === 409) {
      const msg = (err.body as { message?: unknown } | null)?.message;
      if (typeof msg === "string") return msg;
    }
    if (err.status === 400) return "ข้อมูลไม่ถูกต้อง กรุณาตรวจสอบอีกครั้ง";
  }
  return "เกิดข้อผิดพลาด กรุณาลองใหม่";
}

export function shouldRetry(failureCount: number, error: unknown) {
  if (error instanceof ApiError && error.status !== undefined && error.status < 500) return false;
  return failureCount < 2;
}
