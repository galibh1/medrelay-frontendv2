"use client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Activity, ArrowUpRight, LayoutDashboard, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Toaster } from "sonner";
import { create } from "zustand";

const useNav = create<{ open: boolean; set: (open: boolean) => void }>((set) => ({
  open: false,
  set: (open) => set({ open }),
}));
export function Providers({ children }: { children: React.ReactNode }) {
  const [client] = useState(
    () => new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: 12000 } } }),
  );
  const { open, set } = useNav(),
    path = usePathname();
  const area = path.match(/^\/(patient|driver|admin)(?:\/|$)/)?.[1];
  return (
    <QueryClientProvider client={client}>
      <header>
        <div className="wrap flex items-center justify-between gap-4">
          <Link href="/" onClick={() => set(false)} className="brand">
            <Activity />
            MedRelay
          </Link>
          {!area && (
            <nav className={open ? "open" : ""}>
              {["Home", "Services", "About", "FAQ", "Contact"].map((x) => (
                <Link
                  aria-current={
                    path === (x === "Home" ? "/" : `/${x.toLowerCase()}`) ? "page" : undefined
                  }
                  key={x}
                  href={x === "Home" ? "/" : `/${x.toLowerCase()}`}
                  onClick={() => set(false)}
                >
                  {x}
                </Link>
              ))}
            </nav>
          )}
          <div className="flex items-center gap-4">
            {area ? (
              <Link className="row" href={`/${area}`}>
                <LayoutDashboard size={17} />
                Dashboard
              </Link>
            ) : (
              <>
                {" "}
                <Link href="/login" onClick={() => set(false)}>
                  Sign in
                </Link>
                <Link className="btn hidden sm:inline-flex" href="/register">
                  Register <ArrowUpRight size={16} />
                </Link>
                <button
                  className="md:hidden"
                  type="button"
                  aria-expanded={open}
                  aria-label="Menu"
                  onClick={() => set(!open)}
                >
                  {open ? <X /> : <Menu />}
                </button>
              </>
            )}
          </div>
        </div>
      </header>
      {children}
      <Toaster richColors />
    </QueryClientProvider>
  );
}
