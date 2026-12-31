"use client";
import Skeleton from "./skeleton";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";
import { api, type Row } from "@/lib/api";
import { Case } from "./case";
import { Form, label } from "./form";
import { Invoice } from "./payment";
import { Summary, stages } from "./records";
import { Button } from "./ui/button";
import type { Context } from "./workspace";

function Hospitals({ path, done }: { path: string; done: () => void }) {
  const [search, set] = useState("");
  const q = useQuery({
    queryKey: ["hospitals", search],
    queryFn: () =>
      api<Row[]>(
        `hospitals?isActive=true&limit=100${search ? `&search=${encodeURIComponent(search)}` : ""}`,
      ),
  });
  return (
    <>
      <label>
        Destination hospital
        <input
          placeholder="Search hospitals"
          maxLength={40}
          value={search}
          onChange={(e) => set(e.target.value)}
        />
      </label>
      {q.error?.message ||
        (!q.data?.data.length ? (
          <p>{q.isPending ? "Searching…" : "No active hospital found."}</p>
        ) : (
          q.data.data.map((h) => (
            <article className="panel" key={h.id}>
              <Summary r={h} />
              <Form
                path={`${path}/hospital`}
                method="PATCH"
                fields={{}}
                fixed={{ hospitalId: h.id }}
                title="Select hospital"
                done={done}
              />
            </article>
          ))
        ))}
    </>
  );
}
export default function Detail({ role, page, id }: Context) {
  const path = `${page === "assignments" ? "dispatches" : page}/${id}`;
  const q = useQuery({ queryKey: [path], queryFn: () => api(path), refetchInterval: 15000 });
  const client = useQueryClient();
  const done = () => void client.invalidateQueries();
  if (q.error)
    return (
      <p>
        {q.error.message} <Button onClick={done}>Retry</Button>
      </p>
    );
  if (!q.data) return <Skeleton view="details" />;
  const r = q.data.data;
  const stage = stages.indexOf(String(r.status)),
    next = stages[stage + 1];
  const choose = r.status === "PATIENT_PICKED_UP" && !r.hospitalId;
  return (
    <article className="panel">
      <Link href={`/${role}/${page}`}>← Back to {page}</Link>
      <p>Reference · {id}</p>
      {page === "emergencies" ? <Case r={r} role={role} /> : <Summary r={r} />}
      {page === "assignments" && (
        <>
          <p>Emergency · {r.emergencyId}</p>
          {r.status === "ASSIGNED" && (
            <>
              <Form
                fields={{}}
                title="Accept assignment"
                method="PATCH"
                path={`${path}/accept`}
                done={(x) => (x.trip?.id ? location.assign(`/driver/trips/${x.trip.id}`) : done())}
              />
              <details>
                <summary>Reject assignment</summary>
                <Form
                  path={`${path}/reject`}
                  method="PATCH"
                  fields={{ reason: "" }}
                  title="Confirm rejection"
                  done={done}
                />
              </details>
            </>
          )}
          {r.trip && (
            <Link className="btn" href={`/driver/trips/${r.trip.id}`}>
              View trip
            </Link>
          )}
        </>
      )}
      {page === "trips" && (
        <>
          <Invoice trip={r} patient={role === "patient"} />
          <h3>Trip timeline</h3>
          <ol className="timeline">
            {r.history?.map((x) => (
              <li className="mb-3" key={x.status}>
                <strong>{label(String(x.status).toLowerCase())}</strong>
                {new Date(String(x.createdAt)).toLocaleString()}
              </li>
            ))}
          </ol>
          {role === "driver" &&
            stage >= 0 &&
            next &&
            (choose ? (
              <Hospitals path={path} done={done} />
            ) : (
              <Form
                key={next}
                path={`${path}/status`}
                method="PATCH"
                fields={{}}
                fixed={{ status: next }}
                title={`Confirm · ${label(next.toLowerCase())}`}
                done={done}
              />
            ))}
        </>
      )}
    </article>
  );
}
