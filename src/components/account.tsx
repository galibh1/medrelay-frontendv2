"use client";
import { Ambulance, ShieldCheck, UserRound } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import type { Row } from "@/lib/api";
import { api, roles } from "@/lib/api";
import { Form } from "./form";
import { Button } from "./ui/button";

const forms: Record<string, string[]> = {
  login: ["Sign in", "email password"],
  register: ["Create patient account", "name email phone password"],
  "forgot-password": ["Request reset code", "email"],
  "reset-password": ["Reset password", "token newPassword"],
  "verify-email": ["Verify email", "token"],
  "resend-verification": ["Resend verification", "email"],
};
export function enter(r: Row) {
  sessionStorage.removeItem("mrPayment");
  const base = `/${r.role?.toLowerCase()}`;
  const next = new URLSearchParams(location.search).get("next");
  location.assign(
    next?.startsWith(`${base}/`) && /^\/[a-z0-9/-]+$/i.test(next) && !next.includes("//") ? next : base,
  );
}
export default function Account({ mode }: { mode: string }) {
  const [title, keys] = forms[mode];
  const [busy, set] = useState(false);
  return (
    <section className="wrap section access">
      <aside className="access-art">
        <div>
          <span className="kicker">MedRelay / Simulation</span>
          <h2>
            From first call
            <br />
            to hospital care.
          </h2>
        </div>
      </aside>
      <div className="access-form">
        <span className="tag">Account access</span>
        <h1>{mode === "login" ? "Welcome back" : title}</h1>
        {mode === "login" && <p>Sign in with your email or choose a demo role below.</p>}
        {keys.includes("token") && <p>Paste the code from your email.</p>}
        {["register", "reset-password"].includes(mode) && <p>Use 12–72 characters for your password.</p>}
        <Form
          path={`auth/${mode}`}
          fields={Object.fromEntries(keys.split(" ").map((k) => [k, ""]))}
          title={title}
          done={(r) =>
            mode === "login"
              ? enter(r)
              : location.assign(
                  mode === "register"
                    ? "/verify-email"
                    : mode === "forgot-password"
                      ? "/reset-password"
                      : "/login",
                )
          }
        />
        {mode === "login" && (
          <>
            <p className="mt-6">Explore a demo workspace</p>
            <div className="demos">
              {roles.map((role) => (
                <Button
                  key={role}
                  disabled={busy}
                  secondary
                  onClick={async () => {
                    set(true);
                    try {
                      enter((await api(`auth/demo/${role}`, {})).data);
                    } catch (e) {
                      toast.error((e as Error).message);
                      set(false);
                    }
                  }}
                >
                  {role === "driver" ? (
                    <Ambulance />
                  ) : role === "admin" ? (
                    <ShieldCheck />
                  ) : (
                    <UserRound />
                  )}
                  <span>
                    <span className="sr-only">Login as </span>
                    {role}
                  </span>
                </Button>
              ))}
            </div>
          </>
        )}
        <div className="row mt-6 text-sm account-links">
          {Object.entries(forms)
            .filter(
              ([k]) =>
                k !== mode &&
                (mode !== "login" || ["register", "forgot-password", "verify-email"].includes(k)),
            )
            .map(([k, [t]]) => (
              <Link key={k} href={`/${k}`}>
                {t}
              </Link>
            ))}
        </div>
      </div>
    </section>
  );
}
