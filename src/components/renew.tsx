"use client";
import { useEffect, useRef } from "react";
import { restore } from "@/lib/api";
export default function Renew() {
  const started = useRef(false);
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    restore()
      .then(() => location.reload())
      .catch(() => location.replace("/login"));
  }, []);
  return <p>Restoring your session…</p>;
}
