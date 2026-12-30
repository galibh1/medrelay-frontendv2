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

function Content({ role, me }: Context) {
  return (
    <section className="panel">
      <h2>Welcome, {me.name}</h2>
      <p className="mt-3">Manage your account and access your {role} workspace.</p>
      <a href={`/${role}/profile`} className="btn mt-5">
        Manage profile
      </a>
    </section>
  );
}
