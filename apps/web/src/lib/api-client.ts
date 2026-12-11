import axios, { isAxiosError } from "axios";
import type { z } from "zod";

export class ApiError extends Error {
  constructor(public status: number, public body: unknown) {
    super(`API error ${status}`);
  }
}

export const http = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  headers: { Accept: "application/json" },
  timeout: 10_000,
});

export async function apiGet<T>(path: string, schema: z.ZodType<T>): Promise<T> {
  try {
    const res = await http.get(path);
    return schema.parse(res.data);
  } catch (err) {
    if (isAxiosError(err) && err.response) {
      throw new ApiError(err.response.status, err.response.data);
    }
    throw err;
  }
}