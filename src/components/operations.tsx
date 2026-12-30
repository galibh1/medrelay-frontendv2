"use client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Form } from "./form";
import type { Context } from "./workspace";
export const types = ["BASIC", "ADVANCED", "ICU"];
export function Availability({ me }: Context) {
  const client = useQueryClient();
  const { data, error } = useQuery({
    queryKey: ["driver", me.id],
    queryFn: () => api(`drivers/${me.id}`),
  });
  const done = () => void client.invalidateQueries();
  return (
    <>
      <p>{error?.message || data?.data.status} · Update your position before going available.</p>
      <div className="cards">
        <article className="panel">
          <h3>Current location</h3>
          <Form
            fields={{ latitude: "", longitude: "" }}
            path="drivers/me/location"
            title="Update position"
            method="PATCH"
            done={done}
          />
        </article>
        <article className="panel">
          <h3>Duty status</h3>
          <Form
            fields={{ status: "" }}
            options={{ status: ["AVAILABLE", "OFFLINE"] }}
            path="drivers/me/availability"
            title="Update status"
            method="PATCH"
            done={done}
          />
        </article>
      </div>
    </>
  );
}
