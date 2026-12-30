"use client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api, type Row } from "@/lib/api";
import { Form, type Values } from "./form";
import { types } from "./operations";
export function Manage({ page, r }: { page: string; r?: Row }) {
  const client = useQueryClient();
  const done = () => void client.invalidateQueries();
  const cars = useQuery({
    queryKey: ["fleet"],
    enabled: page === "drivers" && !r,
    queryFn: () => api<Row[]>("ambulances?limit=100"),
  });
  if (page === "users" && r)
    return (
      <details>
        <summary>Manage access</summary>
        <Form
          path={`admin/users/${r.id}/status`}
          method="PATCH"
          fields={{ status: r.status || "" }}
          options={{ status: ["ACTIVE", "SUSPENDED", "INACTIVE"] }}
          title="Update user status"
          done={done}
        />
      </details>
    );
  if (page === "drivers" && !r)
    return (
      <details>
        <summary>Add driver</summary>
        <p>Select an unassigned vehicle. The server checks availability.</p>
        {cars.error?.message ||
          cars.data?.data.map((x) => (
            <p key={x.id}>
              {x.registration} · {x.id}
            </p>
          ))}
        <Form
          fields={{ name: "", email: "", password: "", phone: "", licenseNumber: "", ambulanceId: "" }}
          options={{ ambulanceId: cars.data?.data.map((x) => String(x.id)) || [] }}
          path="drivers"
          title="Create driver"
          done={done}
        />
      </details>
    );
  if (!["hospitals", "ambulances"].includes(page)) return null;
  const hospital = page === "hospitals";
  const fields: Values = hospital
    ? {
        name: r?.name || "",
        address: r?.address || "",
        latitude: String(r?.latitude ?? ""),
        longitude: String(r?.longitude ?? ""),
        isActive: String(r?.isActive ?? true),
      }
    : { registration: r?.registration || "", type: r?.type || "", status: r?.status || "INACTIVE" };
  const path = page + (r ? `/${r.id}` : "");
  return (
    <details>
      <summary>
        {r ? "Manage" : "Add"} {hospital ? "hospital" : "ambulance"}
      </summary>
      <Form
        key={JSON.stringify(fields)}
        path={path}
        fields={fields}
        method={r ? "PATCH" : "POST"}
        options={{
          isActive: ["true", "false"],
          type: types,
          status: r ? ["AVAILABLE", "MAINTENANCE", "INACTIVE"] : ["AVAILABLE", "INACTIVE"],
        }}
        title={r ? "Save changes" : "Create"}
        done={done}
      />
      {r && <Form fields={{}} path={path} title="Delete record" method="DELETE" done={done} />}
    </details>
  );
}
