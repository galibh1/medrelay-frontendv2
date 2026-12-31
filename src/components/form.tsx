"use client";
import { useForm } from "@tanstack/react-form";
import { useId } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { api, type Row } from "@/lib/api";
import LocationPicker from "./location-picker";
import { Button } from "./ui/button";
export type Values = Record<string, string>;
export const label = (x: string) =>
  x
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replaceAll("_", " ")
    .replaceAll("-", " ")
    .replace(/^./, (a) => a.toUpperCase());
export function Form({
  fixed,
  path,
  fields,
  title,
  method,
  options = {},
  done,
}: {
  fixed?: object;
  path: string;
  fields: Values;
  title: string;
  method?: string;
  options?: Record<string, string[]>;
  done?: (r: Row) => void;
}) {
  const keys = Object.keys(fields);
  return <Fields {...{ fixed, path, fields, title, method, options, done, keys }} />;
}
function Fields({
  fixed,
  path,
  fields,
  title,
  method,
  options,
  done,
  keys,
}: {
  fixed?: object;
  path: string;
  fields: Values;
  title: string;
  method?: string;
  options: Record<string, string[]>;
  done?: (r: Row) => void;
  keys: string[];
}) {
  const prefix = useId();
  const form = useForm({
    defaultValues: fields,
    onSubmit: async ({ value }) => {
      try {
        const payload: Record<string, unknown> = {};
        for (const [key, v] of Object.entries(value)) {
          if (!v.trim() && key === "requiredType") continue;
          const s =
            key === "email"
              ? z.email()
              : ["contactNumber", "phone"].includes(key)
                ? z.string().regex(/^\+?[0-9]{10,15}$/)
                : key === "newPassword" || (key === "password" && path !== "auth/login")
                  ? z.string().min(12).max(72)
                  : ["longitude", "latitude"].includes(key)
                    ? z
                        .string()
                        .trim()
                        .min(1)
                        .pipe(
                          z.coerce
                            .number<string>()
                            .min(key === "latitude" ? -90 : -180)
                            .max(key === "latitude" ? 90 : 180),
                        )
                    : z
                        .string()
                        .min(
                          ["description", "reason", "pickupAddress", "address"].includes(key) ? 3 : 1,
                        );
          const check = s.safeParse(v);
          if (!check.success) {
            toast.error(
              ["latitude", "longitude"].includes(key)
                ? "Choose a location on the map, use GPS or enter valid coordinates."
                : `${label(key)} — ${check.error.issues[0].message}`,
            );
            return;
          }
          payload[key] = key === "isActive" ? v === "true" : check.data;
        }
        if (
          (path === "dispatches" ||
            path.endsWith("/cancel") ||
            path.endsWith("/reject") ||
            path.startsWith("admin/users/") ||
            method === "DELETE") &&
          !confirm(`${title}?`)
        )
          return;
        const res = await api(path, { ...payload, ...fixed }, method);
        toast.success(res.message);
        form.reset();
        done?.(res.data);
      } catch (e) {
        toast.error((e as Error).message);
      }
    },
  });
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        void form.handleSubmit();
      }}
    >
      {keys
        .filter((k) => k !== "latitude" && k !== "longitude")
        .map((k) => (
          <form.Field key={k} name={k}>
            {(field) => {
              const props = {
                id: prefix + k,
                value: field.state.value,
                onChange: (
                  e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>,
                ) => field.handleChange(e.target.value),
                required: k !== "requiredType",
              };
              return (
                <label htmlFor={prefix + k}>
                  {label(k)}
                  {k === "requiredType" ? " (optional)" : ""}
                  {options[k] ? (
                    <select {...props}>
                      <option value="">Choose…</option>
                      {options[k].map((o) => (
                        <option key={o} value={o}>
                          {o}
                        </option>
                      ))}
                    </select>
                  ) : k === "description" ? (
                    <textarea {...props} />
                  ) : (
                    <input
                      {...props}
                      type={/password/i.test(k) ? "password" : k === "email" ? "email" : "text"}
                      autoComplete={
                        k === "email"
                          ? "email"
                          : /password/i.test(k)
                            ? path === "auth/login" || k === "currentPassword"
                              ? "current-password"
                              : "new-password"
                            : "off"
                      }
                    />
                  )}
                </label>
              );
            }}
          </form.Field>
        ))}
      {keys.includes("latitude") && (
        <form.Subscribe selector={(s) => s.values}>
          {(values) => (
            <LocationPicker
              latitude={values.latitude}
              longitude={values.longitude}
              onChange={(lat, lng) => {
                form.setFieldValue("latitude", lat);
                form.setFieldValue("longitude", lng);
              }}
            />
          )}
        </form.Subscribe>
      )}
      <form.Subscribe selector={(s) => s.isSubmitting}>
        {(busy) => (
          <Button className="mt-3" disabled={busy} type="submit">
            {busy ? "Sending…" : title}
          </Button>
        )}
      </form.Subscribe>
    </form>
  );
}
