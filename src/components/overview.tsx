"use client";
import Skeleton from "./skeleton";

import { useQuery } from "@tanstack/react-query";
import { Ambulance, ArrowRight, ClipboardList, Inbox, MapPin, RadioTower, Route } from "lucide-react";
import Link from "next/link";
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { api, type Role, type Row } from "@/lib/api";
import { label } from "./form";
import { money, Summary } from "./records";

function Activity({ path, href, title }: { path: string; href: string; title: string }) {
  const q = useQuery({ queryKey: [path], queryFn: () => api<Row[]>(`${path}?limit=3`) });
  return (
    <section className="panel activity">
      <h2>
        {path === "trips" ? <Route /> : path.includes("assignments") ? <ClipboardList /> : <MapPin />}
        {title} <span>{q.data?.meta?.total ?? "—"}</span>
      </h2>
      {q.error?.message ||
        (!q.data ? (
          <Skeleton view="activity" />
        ) : !q.data.data.length ? (
          <div className="empty">
            <Inbox />
            No {title.toLowerCase()} yet.
          </div>
        ) : (
          q.data.data.map((r) => (
            <Link className="block py-4 border-t border-slate-200" key={r.id} href={`${href}/${r.id}`}>
              <Summary r={r} compact />
            </Link>
          ))
        ))}
      <Link className="more" href={href}>
        View all →
      </Link>
    </section>
  );
}
export default function Overview({ role, me }: { role: Role; me: Row }) {
  const driver = useQuery({
    queryKey: ["driver", me.id],
    enabled: role === "driver",
    queryFn: () => api(`drivers/${me.id}`),
  });
  const stats = useQuery({
    queryKey: ["statistics"],
    enabled: role === "admin",
    queryFn: () => api<Record<string, Row[]>>("admin/statistics"),
  });
  if (role === "admin")
    return (
      <>
        <div className="task">
          <RadioTower size={34} />
          <div>
            <h3>Dispatch queue</h3>
            <p>Review priorities and assign available crews.</p>
          </div>
          <Link className="btn" href="/admin/emergencies">
            Open queue <ArrowRight size={17} />
          </Link>
        </div>
        {stats.error?.message ||
          (!stats.data ? (
            <Skeleton view="statistics" />
          ) : (
            <div className="cards stats">
              {Object.entries(stats.data.data).map(([name, rows]) => (
                <section key={name} className="panel">
                  <h3>
                    {label(name)}{" "}
                    <strong>{rows.reduce((total, x) => total + (x._count || 0), 0)}</strong>
                  </h3>
                  {!rows.length ? (
                    <p>No activity yet</p>
                  ) : (
                    <>
                      <ResponsiveContainer width="100%" height={86}>
                        <BarChart data={rows}>
                          <XAxis dataKey="status" hide />
                          <YAxis hide allowDecimals={false} />
                          <Tooltip />
                          <Bar
                            maxBarSize={42}
                            dataKey="_count"
                            name="Records"
                            fill={name === "emergencies" ? "#dd233c" : "#356ab4"}
                            radius={[5, 5, 0, 0]}
                          />
                        </BarChart>
                      </ResponsiveContainer>
                      {rows.map((x) => (
                        <p key={x.status + "-" + x.currency}>
                          <span>{x.status?.replaceAll("_", " ")}</span>
                          <strong>{x._count}</strong>{" "}
                          {name === "payments" &&
                            x.status === "PAID" &&
                            money({ currency: x.currency, amountMinor: x._sum?.amountMinor })}
                        </p>
                      ))}
                    </>
                  )}
                </section>
              ))}
            </div>
          ))}
        <Activity path="emergencies" title="Recent emergencies" href="/admin/emergencies" />
      </>
    );
  const patient = role === "patient";
  return (
    <>
      {driver.data && (
        <article className="panel">
          <h3>Duty · {driver.data.data.status}</h3>
          <p>
            {driver.data.data.ambulance?.registration} · {driver.data.data.ambulance?.type} · GPS must be
            updated within five minutes of matching.
          </p>
        </article>
      )}
      <div className="task">
        <Ambulance size={34} />
        <div>
          <h3>{patient ? "Plan a pickup" : "Driver controls"}</h3>
          <p>
            {patient
              ? "Start a simulated transfer with your pickup details."
              : "Keep your location and availability up to date."}
          </p>
        </div>
        <Link className="btn" href={patient ? "/patient/request" : "/driver/availability"}>
          {patient ? "Request ambulance" : "Manage duty status"}
          <ArrowRight size={17} />
        </Link>
      </div>
      <div className="cards">
        <Activity
          path={patient ? "emergencies/me" : "drivers/me/assignments"}
          href={patient ? "/patient/emergencies" : "/driver/assignments"}
          title={patient ? "Emergencies" : "Assignments"}
        />
        <Activity path="trips" href={`/${role}/trips`} title="Trips" />
      </div>
    </>
  );
}
