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
export default function Account({
  mode,
  switchMode,
}: {
  mode: string;
  switchMode?: (next: "login" | "register") => void;
}) {
  const [title, keys] = forms[mode];
  const [busy, set] = useState(false);
  return (
    <section className="wrap section access">
      <div className="access-form">
        <div className="auth-symbol" aria-hidden="true">
          <svg
            width="27"
            height="27"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <title>MedRelay</title>
            <path d="M2 12h5l3-8 4 16 3-8h5" />
          </svg>
        </div>
        <h1>
          {mode === "login" ? "Welcome back" : mode === "register" ? "Create your account" : title}
        </h1>
        {mode === "login" && <p>Sign in to continue to MedRelay.</p>}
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
        <div className="auth-navigation">
          {mode === "register" && (
            <p>
              Already have an account?{" "}
              <Link
                href="/login"
                onNavigate={
                  switchMode
                    ? (event) => {
                        event.preventDefault();
                        switchMode("login");
                      }
                    : undefined
                }
              >
                Sign in
              </Link>
            </p>
          )}

          {mode === "login" && (
            <>
              <div className="auth-recovery">
                <Link href="/forgot-password">Forgot password?</Link>
                <Link href="/verify-email">Verify email</Link>
              </div>
              <p>
                New to MedRelay?{" "}
                <Link
                  href="/register"
                  onNavigate={
                    switchMode
                      ? (event) => {
                          event.preventDefault();
                          switchMode("register");
                        }
                      : undefined
                  }
                >
                  Create an account
                </Link>
              </p>
            </>
          )}

          {mode === "forgot-password" && (
            <p>
              Already received a code? <Link href="/reset-password">Reset password</Link>
            </p>
          )}

          {mode === "verify-email" && (
            <p>
              Didn't receive a code? <Link href="/resend-verification">Resend code</Link>
            </p>
          )}

          {mode === "resend-verification" && (
            <p>
              <Link href="/verify-email">Enter verification code</Link>
            </p>
          )}

          {mode !== "login" && mode !== "register" && (
            <p>
              <Link
                href="/login"
                onNavigate={
                  switchMode
                    ? (event) => {
                        event.preventDefault();
                        switchMode("login");
                      }
                    : undefined
                }
              >
                ← Back to sign in
              </Link>
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
