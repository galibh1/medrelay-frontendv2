import { cookies } from "next/headers";
import type { Row } from "./api";
export const base = process.env.API_URL || "https://medrelay-backend.vercel.app/api/v1";
export async function viewer(): Promise<Row | null> {
  const token = (await cookies()).get("mr")?.value;
  if (!token) return null;
  const r = await fetch(`${base}/users/me`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
    signal: AbortSignal.timeout(10000),
  });
  if (!r.ok) return null;
  return (await r.json()).data;
}
