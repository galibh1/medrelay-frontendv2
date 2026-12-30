"use client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { api, type Role, type Row } from "@/lib/api";
import { Form } from "./form";
import { priorities, Summary } from "./records";
import { Button } from "./ui/button";
export function Case({ r, role }: { r: Row; role: Role }) {
  const path = `emergencies/${r.id}`;
  const admin = role === "admin",
    eligible = admin && r.status === "PRIORITIZED";
  const [job, set] = useState("");
  const client = useQueryClient();
  const update = () => void client.invalidateQueries();
  const q = useQuery({
    queryKey: [path, "crew"],
    enabled: eligible,
    queryFn: () => api<Row[]>(`${path}/recommendations`),
  });
  return (
    <>
      <Summary r={r} />
      {admin && r.status === "PENDING" && (
        <Form
          fields={{ priority: "" }}
          options={{ priority: priorities }}
          title="Set priority"
          path={`${path}/priority`}
          method="PATCH"
          done={update}
        />
      )}
      {eligible && (
        <>
          <h3>Recommended crews</h3>
          <Button secondary onClick={() => q.refetch()}>
            Refresh distances
          </Button>
          <p>
            {q.error?.message ||
              (q.isPending
                ? "Checking availability…"
                : !q.data?.data.length
                  ? "No eligible crew. Confirm availability, location and vehicle type."
                  : "Closest first")}
          </p>
          {q.data?.data.map((x) => (
            <article className="panel" key={x.driverId}>
              <Summary r={x} />
              <p>{x.distanceKm} km from pickup</p>
              <Form
                fixed={{ emergencyId: r.id, driverId: x.driverId, ambulanceId: x.ambulanceId }}
                path="dispatches"
                fields={{}}
                title={`Assign ${x.registration}`}
                done={(d) => {
                  set(String(d.id));
                  update();
                }}
              />
            </article>
          ))}
        </>
      )}
      {job && r.status === "DISPATCHED" && (
        <Form
          fields={{ reason: "" }}
          title="Withdraw pending dispatch"
          path={`dispatches/${job}/withdraw`}
          method="PATCH"
          done={() => {
            set("");
            update();
          }}
        />
      )}
      {["PENDING", "PRIORITIZED", "DISPATCHED", "IN_PROGRESS"].includes(String(r.status)) && (
        <details>
          <summary>Cancel emergency</summary>
          <Form
            fields={{ reason: "" }}
            method="PATCH"
            path={`${path}/cancel`}
            title="Confirm cancellation"
            done={update}
          />
        </details>
      )}
    </>
  );
}
