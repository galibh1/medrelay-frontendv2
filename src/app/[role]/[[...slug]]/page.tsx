import {
  Ambulance,
  ClipboardList,
  ContactRound,
  Hospital,
  LayoutGrid,
  type LucideIcon,
  MapPin,
  ReceiptText,
  Route,
  Satellite,
  ScrollText,
  UserRound,
  Users,
} from "lucide-react";
import { cookies } from "next/headers";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { z } from "zod";
import Renew from "@/components/renew";
import Workspace from "@/components/workspace";
import { roles } from "@/lib/api";
import { menu, names } from "@/lib/menu";
import { viewer } from "@/lib/server";

const icons: Record<string, LucideIcon> = {
  "": LayoutGrid,
  request: Ambulance,
  emergencies: MapPin,
  trips: Route,
  payments: ReceiptText,
  profile: UserRound,
  assignments: ClipboardList,
  availability: Satellite,
  drivers: ContactRound,
  ambulances: Ambulance,
  hospitals: Hospital,
  users: Users,
  "audit-logs": ScrollText,
};
function NavIcon({ name }: { name: string }) {
  const Icon = icons[name] || LayoutGrid;
  return <Icon size={19} />;
}
export default async function Page({ params }: { params: Promise<{ role: string; slug?: string[] }> }) {
  const { role: key, slug = [] } = await params;
  const role = roles.find((r) => r === key);
  const [page = "", id] = slug;
  if (
    !role ||
    slug.length > 2 ||
    (page && !menu[role].includes(page)) ||
    (id && (!["assignments", "emergencies", "trips"].includes(page) || !z.uuid().safeParse(id).success))
  )
    notFound();
  const me = await viewer();
  if (!me) {
    const jar = await cookies();
    if (!jar.has("mr") && jar.has("renew")) return <Renew />;
    redirect("/login");
  }
  if (me.role !== role.toUpperCase()) redirect(`/${me.role?.toLowerCase()}`);
  return (
    <section className="wrap section dashboard">
      <aside>
        <div className="identity">
          <span>{me.name?.slice(0, 1)}</span>
          <div>
            <strong>{me.name}</strong>
            <small>{role} workspace</small>
          </div>
        </div>
        <div className="rail">
          {["", ...menu[role]].map((p) => (
            <Link
              key={p}
              prefetch={false}
              href={`/${role}${p ? `/${p}` : ""}`}
              aria-current={page === p ? "page" : undefined}
            >
              <NavIcon name={p} />
              {names[p] || "Overview"}
            </Link>
          ))}
        </div>
      </aside>
      <div>
        <span className="tag">MedRelay / {role}</span>
        <h1>
          {id
            ? `${names[page]} / ${id.slice(0, 8)}`
            : names[page] || `${role[0].toUpperCase()}${role.slice(1)} overview`}
        </h1>
        <Suspense fallback="Loading workspace…">
          <Workspace key={slug.join("/")} {...{ role, page, id, me }} />
        </Suspense>
      </div>
    </section>
  );
}
