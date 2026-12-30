import { ofetch } from "ofetch";
export type Row = {
  entityType?: string;
  entityId?: string;
  distanceKm?: number;
  assignedAt?: string;
  hospital?: Row;
  dispatchId?: string;
  emergencyId?: string;
  licenseNumber?: string;
  id?: string;
  userId?: string;
  role?: string;
  name?: string;
  email?: string;
  phone?: string;
  status?: string;
  priority?: string;
  createdAt?: string;
  type?: string;
  registration?: string;
  isActive?: boolean;
  address?: string;
  contactNumber?: string;
  pickupAddress?: string;
  description?: string;
  latitude?: number;
  longitude?: number;
  action?: string;
  driverId?: string;
  ambulanceId?: string;
  hospitalId?: string;
  invoiceId?: string;
  paymentId?: string;
  checkoutUrl?: string;
  currency?: string;
  amountMinor?: number;
  invoice?: Row;
  trip?: Row;
  ambulance?: Row;
  user?: Row;
  emergency?: Row;
  history?: Row[];
  _count?: number;
  _sum?: { amountMinor?: number };
};
export type Result<T = Row> = { data: T; message: string; meta?: { total: number; totalPages: number } };
let renewal: Promise<void> | undefined;
export function restore() {
  if (!renewal) {
    const refresh = async () => {
      await ofetch("/api/auth/session", { method: "POST", body: {}, retry: 0, timeout: 17000 });
    };
    renewal = (navigator.locks ? navigator.locks.request("medrelay-session", refresh) : refresh())
      .then(() => undefined)
      .finally(() => {
        renewal = undefined;
      });
  }
  return renewal;
}
export async function api<T = Row>(path: string, body?: object, method = body ? "POST" : "GET") {
  try {
    return await ofetch<Result<T>>(`/api/${path}`, { body, method, retry: 0, timeout: 18000 });
  } catch (err) {
    const e = err as { status?: number; data?: { message?: string } };
    if (e.status === 401 && !path.startsWith("auth/")) {
      try {
        await restore();
      } catch {
        location.assign("/login");
        throw Error("Sign in again");
      }
      if (method === "GET") return ofetch<Result<T>>(`/api/${path}`, { retry: 0, timeout: 18000 });
      throw Error("Session renewed. Check the record and submit again.");
    }
    throw Error(e.data?.message || "Connection failed. Check the current record before retrying.");
  }
}
export const roles = ["patient", "driver", "admin"] as const;
export type Role = (typeof roles)[number];
