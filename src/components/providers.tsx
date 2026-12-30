"use client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Activity, ArrowUpRight, LayoutDashboard, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Toaster } from "sonner";
import { create } from "zustand";
import Account from "./account";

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
  const [mode, show] = useState<"login" | "register" | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const priorPath = useRef(path);
  useEffect(() => {
    if (priorPath.current !== path) dialog.current?.close();
    priorPath.current = path;
  }, [path]);
  useEffect(() => {
    if (!mode) return;
    const el = dialog.current;
    if (!el) return;
    el.showModal();
    el.scrollTop = 0;
    el.querySelector("input")?.focus({ preventScroll: true });
    const close = () => el.close();
    window.addEventListener("popstate", close);
    return () => window.removeEventListener("popstate", close);
  }, [mode]);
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
              {["Home", "Services", "How it works", "About", "FAQ", "Contact"].map((x) => (
                <Link
                  aria-current={
                    path === (x === "Home" ? "/" : `/${x.toLowerCase()}`) ? "page" : undefined
                  }
                  key={x}
                  href={
                    x === "How it works" ? "/#how-it-works" : x === "Home" ? "/" : `/${x.toLowerCase()}`
                  }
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
                <Link
                  href="/login"
                  onNavigate={(event) => {
                    event.preventDefault();
                    set(false);
                    show("login");
                  }}
                >
                  Sign in
                </Link>
                <Link
                  className="btn join"
                  href="/register"
                  onNavigate={(event) => {
                    event.preventDefault();
                    set(false);
                    show("register");
                  }}
                >
                  Create account <ArrowUpRight size={16} />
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
      {mode ? (
        <dialog
          className="accessModal"
          ref={dialog}
          aria-label={mode === "login" ? "Sign in" : "Create account"}
          onClose={() => show(null)}
          onPointerDown={(event) => {
            const box = event.currentTarget.getBoundingClientRect();
            if (
              event.target === event.currentTarget &&
              (event.clientX < box.left ||
                event.clientX > box.right ||
                event.clientY < box.top ||
                event.clientY > box.bottom)
            )
              event.currentTarget.close();
          }}
        >
          <button
            className="dismiss"
            type="button"
            aria-label="Close"
            onClick={() => dialog.current?.close()}
          >
            <X size={19} />
          </button>
          <Account key={mode} mode={mode} switchMode={show} />
          <Toaster richColors />
        </dialog>
      ) : (
        <Toaster richColors />
      )}
    </QueryClientProvider>
  );
}
