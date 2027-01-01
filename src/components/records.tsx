"use client";
import Skeleton from "./skeleton";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { ArrowRight, MapPin, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";
import { api, type Row } from "@/lib/api";
import { label } from "./form";
import { Manage } from "./manage";
import { Button } from "./ui/button";
import type { Context } from "./workspace";
export const stages = [
  "ASSIGNED",
  "EN_ROUTE_TO_PICKUP",
  "ARRIVED_AT_PICKUP",
  "PATIENT_PICKED_UP",
  "EN_ROUTE_TO_HOSPITAL",
  "ARRIVED_AT_HOSPITAL",
  "COMPLETED",
];
export const priorities = ["LOW", "MEDIUM", "HIGH", "CRITICAL"];
const filters: Record<string, string[]> = {
  emergencies: ["PENDING", "PRIORITIZED", "DISPATCHED", "IN_PROGRESS", "COMPLETED", "CANCELLED"],
  trips: [...stages, "CANCELLED"],
  assignments: ["ASSIGNED", "ACCEPTED", "REJECTED", "CANCELLED", "COMPLETED"],
  users: ["ACTIVE", "SUSPENDED", "INACTIVE"],
  drivers: ["AVAILABLE", "RESERVED", "ON_TRIP", "OFFLINE"],
  ambulances: ["AVAILABLE", "RESERVED", "ON_TRIP", "INACTIVE", "MAINTENANCE"],
  payments: ["PAID", "PENDING", "PROCESSING", "EXPIRED", "REFUNDED", "FAILED"],
};
export const money = (r: Row) =>
  r.amountMinor === undefined
    ? ""
    : new Intl.NumberFormat("en-US", { style: "currency", currency: r.currency || "USD" }).format(
        r.amountMinor / 100,
      );
export function Summary({
  r,
  compact,
  detailsHref,
}: {
  r: Row;
  compact?: boolean;
  detailsHref?: string;
}) {
  const time = r.createdAt || r.assignedAt;
  return (
    <>
      <div className="row justify-between">
        <h3>
          {r.name ||
            r.user?.name ||
            r.registration ||
            r.pickupAddress ||
            r.action ||
            money(r) ||
            r.id?.slice(0, 8)}
        </h3>
        <span className="pill" data-status={r.status}>
          {r.status?.replaceAll("_", " ") ||
            r.role ||
            (r.isActive === undefined ? "" : r.isActive ? "Active" : "Inactive")}
        </span>
      </div>
      <p>
        {[
          r.priority,
          r.type,
          r.role,
          r.email,
          r.user?.email,
          r.licenseNumber,
          r.ambulance?.registration,
          r.ambulance?.type,
          r.invoiceId,
          r.entityType,
          r.entityId,
          r.address,
          r.contactNumber,
          r.description,
          r.hospital?.name,
          time && format(new Date(time), "dd MMM yyyy · HH:mm"),
        ]
          .filter(Boolean)
          .join(" · ")}
      </p>
      {!compact && (detailsHref || (r.latitude != null && r.longitude != null)) && (
        <div className="flex flex-wrap items-center gap-3 border-t border-slate-200 pt-4 max-sm:flex-col max-sm:items-stretch">
          {r.latitude != null && r.longitude != null && (
            <a
              href={`https://maps.google.com/?q=${r.latitude},${r.longitude}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              <MapPin size={17} aria-hidden="true" /> View coordinates{" "}
              <ArrowUpRight size={15} aria-hidden="true" />
            </a>
          )}
          {detailsHref && (
            <Link
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#112943] px-4 text-sm font-semibold text-white hover:bg-[#204467]"
              href={detailsHref}
            >
              View details <ArrowRight size={17} aria-hidden="true" />
            </Link>
          )}
        </div>
      )}
    </>
  );
}
export default function Records(ctx: Context) {
  const { role, page } = ctx;
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const search = useSearchParams(),
    pathname = usePathname(),
    router = useRouter();
  const params = new URLSearchParams();
  const options: Record<string, string[]> = {};
  if (filters[page]) options.status = filters[page];
  if (page === "emergencies")
    Object.assign(options, {
      priority: priorities,
      sortBy: ["createdAt", "priority"],
      sortOrder: ["asc", "desc"],
    });
  if (page === "ambulances") options.type = ["BASIC", "ADVANCED", "ICU"];
  if (page === "hospitals") options.isActive = ["true", "false"];
  if (page === "users") options.role = ["PATIENT", "DRIVER", "ADMIN"];
  const searchable = ["users", "drivers", "ambulances", "hospitals"].includes(page);
  for (const [k, values] of Object.entries(options)) {
    const v = search.get(k);
    if (v && values.includes(v)) params.set(k, v);
  }
  if (searchable && search.get("search"))
    params.set("search", String(search.get("search")).slice(0, 40));
  const index = Math.min(100000, Math.max(1, parseInt(search.get("page") || "1", 10) || 1));
  params.set("page", String(index));
  const route =
    page === "assignments"
      ? "drivers/me/assignments"
      : page === "emergencies" && role === "patient"
        ? "emergencies/me"
        : ["payments", "users", "audit-logs"].includes(page)
          ? `admin/${page}`
          : page;
  const path = `${route}?${params}`;
  const q = useQuery({
    queryKey: [path],
    queryFn: () => api<Row[]>(path),
    refetchInterval: ["emergencies", "trips", "assignments"].includes(page) ? 20000 : false,
  });
  function move(n: number) {
    params.set("page", String(n));
    router.push(`${pathname}?${params}`);
  }
  return (
    <>
      {role === "admin" && <Manage page={page} />}
      <form
        className="row mb-4"
        key={search.toString()}
        onSubmit={(e) => {
          e.preventDefault();
          clearTimeout(timer.current);
          params.forEach((_, k) => {
            if (k !== "page") params.set(k, "");
          });
          for (const [k, v] of new FormData(e.currentTarget))
            if (v) params.set(k, String(v));
            else params.delete(k);
          move(1);
        }}
      >
        {searchable && (
          <label>
            Search
            <input
              onChange={(e) => {
                const form = e.currentTarget.form;
                clearTimeout(timer.current);
                timer.current = setTimeout(() => form?.requestSubmit(), 500);
              }}
              name="search"
              maxLength={40}
              defaultValue={params.get("search") || ""}
            />
          </label>
        )}
        {Object.entries(options).map(([k, values]) => (
          <label key={k}>
            {label(k)}
            <select name={k} defaultValue={params.get(k) || ""}>
              <option value="">All</option>
              {values.map((v) => (
                <option value={v} key={v}>
                  {v}
                </option>
              ))}
            </select>
          </label>
        ))}
        {(searchable || Object.keys(options).length > 0) && <Button type="submit">Apply</Button>}
        <Button secondary onClick={() => router.push(pathname)}>
          Reset
        </Button>
      </form>
      {q.isPending ? (
        <Skeleton view="records" />
      ) : q.error ? (
        <p role="alert">
          {q.error.message}{" "}
          <Button secondary onClick={() => q.refetch()}>
            Retry
          </Button>
        </p>
      ) : (
        <>
          <p>{q.data.meta?.total ?? q.data.data.length} records</p>
          {!q.data.data.length && (
            <div className="panel">No matching records. Clear filters or check back later.</div>
          )}
          {q.data.data.map((r) => (
            <article key={r.id || r.userId} className="panel">
              <Summary
                r={r}
                detailsHref={
                  ["emergencies", "assignments", "trips"].includes(page)
                    ? `${pathname}/${r.id}`
                    : undefined
                }
              />
              {role === "admin" && <Manage page={page} r={r} />}
            </article>
          ))}
          <div className="row">
            <Button disabled={index === 1} secondary onClick={() => move(index - 1)}>
              Previous
            </Button>
            Page {index}
            <Button
              secondary
              disabled={
                index >= (q.data.meta?.totalPages || Math.ceil((q.data.meta?.total || 0) / 20) || 1)
              }
              onClick={() => move(index + 1)}
            >
              Next
            </Button>
          </div>
        </>
      )}
    </>
  );
}
