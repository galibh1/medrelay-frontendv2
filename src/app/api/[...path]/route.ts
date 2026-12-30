import { cookies } from "next/headers";
import { type NextRequest, NextResponse } from "next/server";
import { roles } from "@/lib/api";
import { base } from "@/lib/server";

async function handle(req: NextRequest, ctx: { params: Promise<{ path: string[] }> }) {
  const jar = await cookies();
  const reply = (message: string, status: number) =>
    NextResponse.json({ message }, { status, headers: { "Cache-Control": "no-store" } });
  const { method } = req;
  if (
    method !== "GET" &&
    (!req.headers.get("origin") ||
      req.headers.get("origin") !== `${req.nextUrl.protocol}//${req.headers.get("host")}` ||
      !req.headers.get("content-type")?.startsWith("application/json"))
  )
    return reply("Invalid origin or content", 403);
  let path = (await ctx.params).path.join("/");
  if (
    !/^(auth|admin|users|drivers|hospitals|ambulances|emergencies|dispatches|trips|payments)(\/[a-zA-Z0-9-]+)+$|^(drivers|hospitals|ambulances|emergencies|dispatches|trips)$/.test(
      path,
    ) ||
    path.startsWith("auth/google") ||
    path.includes("webhook") ||
    path === "auth/refresh-token"
  )
    return reply("Unsupported route", 404);
  if (
    path.toLowerCase().startsWith("auth/") &&
    !/^auth\/(login|logout|register|verify-email|resend-verification|forgot-password|reset-password|session|demo\/(patient|driver|admin))$/.test(
      path,
    )
  )
    return reply("Invalid authentication route", 404);
  let body = method === "GET" ? undefined : await req.text();
  if (body && body.length > 16000) return reply("Input too large", 413);
  let expected = "";
  if (path.startsWith("auth/demo/")) {
    const role = roles.find((x) => path === `auth/demo/${x}`);
    if (!role || method !== "POST") return reply("Invalid role", 400);
    expected = role.toUpperCase();
    const email = process.env[`DEMO_${expected}_EMAIL`],
      password = process.env[`DEMO_${expected}_PASSWORD`];
    if (!email || !password) return reply("This demo account is not configured.", 503);
    path = "auth/login";
    body = JSON.stringify({ email, password });
  }
  const opts = {
    httpOnly: true,
    secure: req.nextUrl.protocol === "https:" || process.env.VERCEL === "1",
    sameSite: "lax" as const,
    path: "/",
  };
  function clear() {
    jar.delete("mr");
    jar.delete("renew");
  }
  async function send(route: string, verb: string, payload?: string, token?: string) {
    return fetch(`${base}/${route}`, {
      method: verb,
      body: payload,
      redirect: "error",
      cache: "no-store",
      signal: AbortSignal.timeout(14000),
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });
  }
  function save(d: { accessToken: string; refreshToken: string; expiresIn: number }) {
    if (!d.accessToken || !d.refreshToken) throw Error();
    jar.set("mr", d.accessToken, { ...opts, maxAge: d.expiresIn });
    jar.set("renew", d.refreshToken, { ...opts, maxAge: 604800 });
  }
  try {
    if (path === "auth/session" && method === "POST") {
      if (jar.has("mr") && (await send("users/me", "GET", undefined, jar.get("mr")?.value)).ok)
        return reply("Session active", 200);
      const refreshToken = jar.get("renew")?.value;
      if (!refreshToken) return reply("Sign in again", 401);
      const r = await send("auth/refresh-token", "POST", JSON.stringify({ refreshToken }));
      if (!r.ok) {
        if (r.status === 401) clear();
        return reply("Please sign in again", r.status);
      }
      save((await r.json()).data);
      return reply("Session renewed", 200);
    }
    if (path === "auth/session") return reply("Unsupported method", 405);
    const login = path === "auth/login";
    const r = await send(
      path + (login ? "" : req.nextUrl.search),
      method,
      body,
      login ? undefined : jar.get("mr")?.value,
    );
    const json = await r.json();
    if (login) {
      if (!r.ok) return reply(json.message || "Login failed", r.status);
      const profile = await send("users/me", "GET", undefined, json.data.accessToken);
      if (!profile.ok) return reply("Could not load profile", 401);
      const { role } = (await profile.json()).data;
      if (!roles.some((x) => x.toUpperCase() === role) || (expected && expected !== role))
        return reply("Role mismatch", 403);
      save(json.data);
      return NextResponse.json({ data: { role }, message: "Signed in" });
    }
    if (path === "users/change-password" && r.ok) clear();
    return NextResponse.json(json, { status: r.status, headers: { "Cache-Control": "no-store" } });
  } catch {
    return reply("MedRelay service unavailable", 502);
  } finally {
    if (path === "auth/logout" && method === "POST") clear();
  }
}

export { handle as GET, handle as POST, handle as PATCH, handle as DELETE };
