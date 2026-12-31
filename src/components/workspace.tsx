"use client";
import type { Role, Row } from "@/lib/api";
import { api } from "@/lib/api";
import { Form } from "./form";
import { Button } from "./ui/button";
export type Context = { role: Role; me: Row; page: string; id?: string };
export default function Workspace(ctx: Context) {
  const { me, page } = ctx;
  return (
    <>
      <div className="row justify-between mb-6 sessionbar">
        <span>{me.email}</span>
        <Button
          secondary
          onClick={async () => {
            try {
              await api("auth/logout", {});
            } finally {
              sessionStorage.removeItem("mrPayment");
              location.assign("/login");
            }
          }}
        >
          Sign out
        </Button>
      </div>
      {page === "profile" ? (
        <div className="cards">
          <section className="panel">
            <h3>Contact details</h3>
            <Form
              path="users/me"
              fields={{ name: me.name || "", phone: me.phone || "" }}
              title="Save profile"
              method="PATCH"
              done={() => location.reload()}
            />
          </section>
          <section className="panel">
            <h3>Account security</h3>
            <Form
              path="users/change-password"
              fields={{ currentPassword: "", newPassword: "" }}
              method="PATCH"
              title="Change password"
              done={() => location.assign("/login")}
            />
          </section>
        </div>
      ) : (
        <Content {...ctx} />
      )}
    </>
  );
}

import Detail from "./detail";
import { Availability } from "./operations";
import Overview from "./overview";
import { Bills } from "./payment";
import Records from "./records";
import { Request } from "./request";

function Content(ctx: Context) {
  if (ctx.role === "patient" && ctx.page === "payments" && !ctx.id) {
    return <Bills />;
  }

  if (ctx.role === "admin" && ctx.page && !ctx.id) {
    return <Records {...ctx} />;
  }
  if (ctx.role === "driver" && !ctx.id) {
    if (ctx.page === "availability") {
      return <Availability {...ctx} />;
    }

    if (["assignments", "trips"].includes(ctx.page)) {
      return <Records {...ctx} />;
    }
  }
  if (ctx.id) {
    return <Detail {...ctx} />;
  }
  if (ctx.page === "request" && ctx.role === "patient") {
    return <Request />;
  }
  if (!ctx.page) {
    return <Overview role={ctx.role} me={ctx.me} />;
  }

  if (ctx.role === "patient" && !ctx.id && ["emergencies", "trips"].includes(ctx.page)) {
    return <Records {...ctx} />;
  }

  return (
    <section className="panel">
      <h2>Workspace</h2>
      <p className="mt-3">This section is currently being prepared.</p>
      <a href={`/${ctx.role}`} className="btn mt-5">
        Back to dashboard
      </a>
    </section>
  );
}
