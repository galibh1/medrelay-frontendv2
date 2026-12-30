"use client";
import { useForm } from "@tanstack/react-form";
import { useState } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { createStore, useStore } from "zustand";
import { api } from "@/lib/api";
import { label } from "./form";
import { Button } from "./ui/button";

const coordinate = (max: number) =>
  z.string().trim().min(1).pipe(z.coerce.number<string>().min(-max).max(max));
const pickup = z.object({
  pickupAddress: z.string().trim().min(3).max(300),
  latitude: coordinate(90),
  longitude: coordinate(180),
});
const details = z.object({
  contactNumber: z
    .string()
    .trim()
    .regex(/^\+?[0-9]{8,15}$/),
  description: z.string().trim().min(3).max(1000),
  requiredType: z.enum(["", "BASIC", "ADVANCED", "ICU"]),
});
const fields = {
  pickupAddress: "",
  latitude: "",
  longitude: "",
  contactNumber: "",
  description: "",
  requiredType: "",
};
export function Request() {
  const [store] = useState(() => createStore<{ step: number }>(() => ({ step: 0 })));
  const { step } = useStore(store);
  const [error, setError] = useState("");
  const form = useForm({
    defaultValues: fields,
    onSubmit: async ({ value }) => {
      setError("");
      const result = [pickup, details, pickup.extend(details.shape)][step].safeParse(value);
      if (!result.success) {
        const e = result.error.issues[0];
        setError(`${label(e.path.join(" "))} — ${e.message}`);
        return;
      }
      if (step !== 2) {
        store.setState({ step: step + 1 });
        return;
      }
      try {
        const body = pickup.extend(details.shape).parse(value);
        const res = await api("emergencies", { ...body, requiredType: body.requiredType || undefined });
        location.assign(`/patient/emergencies/${res.data.id}`);
      } catch (e) {
        setError((e as Error).message);
      }
    },
  });
  return (
    <section className="panel">
      <div className="row mb-6">
        {["Pickup", "Emergency", "Review"].map((name, i) => (
          <span key={name} className={step === i ? "pill" : "text-slate-500"}>
            {i + 1} · {name}
          </span>
        ))}
      </div>
      <h3>
        {["Where should the crew arrive?", "What support is needed?", "Confirm this simulation"][step]}
      </h3>
      <p>Use fictional patient information. For real emergencies in Bangladesh call 999.</p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void form.handleSubmit();
        }}
      >
        {(Object.keys(fields) as (keyof typeof fields)[]).map((k, i) =>
          step === 2 || Math.floor(i / 3) === step ? (
            <form.Field key={k} name={k}>
              {(field) => {
                const props = {
                  id: k,
                  value: field.state.value,
                  onChange: (
                    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>,
                  ) => field.handleChange(e.target.value),
                };
                return step === 2 ? (
                  <div>
                    <strong>{label(k)}</strong>
                    <p>{props.value || "Any eligible type"}</p>
                  </div>
                ) : (
                  <label htmlFor={k}>
                    {label(k)}
                    {k === "requiredType" ? (
                      <select {...props}>
                        <option value="">Any eligible type</option>
                        <option>BASIC</option>
                        <option>ADVANCED</option>
                        <option>ICU</option>
                      </select>
                    ) : k === "description" ? (
                      <textarea {...props} />
                    ) : (
                      <input {...props} required />
                    )}
                  </label>
                );
              }}
            </form.Field>
          ) : null,
        )}
        {step === 0 && (
          <Button
            secondary
            onClick={() => {
              if (!navigator.geolocation) {
                setError("Enter coordinates manually.");
                return;
              }
              navigator.geolocation.getCurrentPosition(
                (p) => {
                  if (store.getState().step !== 0) return;
                  form.setFieldValue("latitude", String(p.coords.latitude));
                  form.setFieldValue("longitude", String(p.coords.longitude));
                  toast.success("Coordinates added. Enter the street address separately.");
                },
                () => setError("Location unavailable. Type your coordinates manually."),
                { timeout: 8000 },
              );
            }}
          >
            Use my current location
          </Button>
        )}
        {error && (
          <p className="text-red-700" role="alert">
            {error}
          </p>
        )}
        <form.Subscribe selector={(s) => s.isSubmitting}>
          {(busy) => (
            <div className="row mt-6">
              {step > 0 && (
                <Button
                  secondary
                  disabled={busy}
                  onClick={() => {
                    setError("");
                    store.setState({ step: step - 1 });
                  }}
                >
                  Back
                </Button>
              )}
              <Button disabled={busy} type="submit">
                {busy ? "Please wait…" : step === 2 ? "Confirm request" : "Continue"}
              </Button>
            </div>
          )}
        </form.Subscribe>
      </form>
    </section>
  );
}
