"use client";
import Skeleton from "./skeleton";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { api, type Row } from "@/lib/api";
import { money } from "./records";
import { Button } from "./ui/button";
export function Invoice({ trip, patient }: { trip: Row; patient: boolean }) {
  const [busy, set] = useState(false);
  const inv = trip.invoice;
  if (!inv) return null;
  async function pay() {
    set(true);
    try {
      const { data } = await api("payments/checkout", { invoiceId: inv?.id });
      const url = new URL(String(data.checkoutUrl));
      if (
        url.origin !== "https://checkout.stripe.com" ||
        !["/c/pay/cs_test_", "/g/pay/cs_test_"].some((prefix) => url.pathname.startsWith(prefix)) ||
        !z.uuid().safeParse(data.paymentId).success ||
        data.invoiceId !== inv?.id ||
        data.amountMinor !== inv?.amountMinor
      )
        throw Error("Check Stripe sandbox configuration and invoice amount.");
      sessionStorage.setItem(
        "mrPayment",
        JSON.stringify({ id: data.paymentId, invoice: inv?.id, trip: trip.id }),
      );
      location.assign(url.href);
    } catch (e) {
      toast.error((e as Error).message);
      set(false);
    }
  }
  return (
    <article className="panel">
      <h3>
        {money(inv)} · {inv.status}
      </h3>
      <p>Invoice {inv.id}</p>
      {patient && trip.status === "COMPLETED" && inv.status === "UNPAID" && (
        <Button disabled={busy} onClick={pay}>
          Pay now · Stripe test
        </Button>
      )}
    </article>
  );
}
function Bill({ id }: { id: string }) {
  const q = useQuery({ queryKey: [`trips/${id}`], queryFn: () => api(`trips/${id}`) });
  return (
    <div>
      <Link href={`/patient/trips/${id}`}>Trip {id.slice(0, 8)} ↗</Link>
      {q.data ? <Invoice trip={q.data.data} patient /> : q.error ? <p>{q.error.message}</p> : <Skeleton view="invoice" />}
    </div>
  );
}
export function Bills() {
  const index = Math.max(1, Number(useSearchParams().get("page")) || 1);
  const q = useQuery({
    queryKey: ["invoices", index],
    queryFn: () => api<Row[]>(`trips?status=COMPLETED&limit=5&page=${index}`),
  });
  return (
    <>
      <Link className="btn secondary" href="/payment/success">
        Check last checkout
      </Link>
      <p>Invoices from completed trips · Page {index}</p>
      {q.error?.message ||
        (q.isPending
          ? <Skeleton view="records" />
          : !q.data?.data.length
            ? "No completed trips here."
            : q.data.data.map((t) => <Bill key={t.id} id={String(t.id)} />))}
      <div className="row">
        {index > 1 && <Link href={`?page=${index - 1}`}>Previous</Link>}
        {index < (q.data?.meta?.totalPages || 1) && <Link href={`?page=${index + 1}`}>Next</Link>}
      </div>
    </>
  );
}
export function Verify() {
  const [state, set] = useState("Checking the saved checkout…"),
    [retry, again] = useState(0);
  const client = useQueryClient();
  useEffect(() => {
    if (retry) set("Checking payment again…");
    let stop = false,
      t: ReturnType<typeof setTimeout>;
    const saved = JSON.parse(sessionStorage.getItem("mrPayment") || "null");
    if (!saved || ![saved.id, saved.invoice, saved.trip].every((x) => z.uuid().safeParse(x).success)) {
      set("No checkout in this tab. Open your invoices to verify.");
      return;
    }
    async function check(n: number) {
      try {
        const { data } = await api(`payments/${saved.id}`);
        if (stop) return;
        if (data.invoiceId !== saved.invoice || data.id !== saved.id) throw Error("Invoice mismatch");
        if (data.status === "PAID") {
          const trip = await api(`trips/${saved.trip}`);
          if (trip.data.invoice?.id !== saved.invoice || trip.data.invoice?.status !== "PAID")
            throw Error("Waiting for invoice reconciliation.");
          set(`Payment verified · ${money(data)} · PAID`);
          void client.invalidateQueries();
          return;
        }
        set(`Payment status · ${data.status}`);
        if (n < 5 && ["PENDING", "PROCESSING"].includes(String(data.status)))
          t = setTimeout(() => check(n + 1), 1500 * 2 ** n);
      } catch (e) {
        set((e as Error).message);
      }
    }
    void check(0);
    return () => {
      stop = true;
      clearTimeout(t);
    };
  }, [retry, client]);
  return (
    <section className="wrap section">
      <h1>Payment verification</h1>
      <p aria-live="polite">{state}</p>
      <div className="row">
        <Button onClick={() => again(retry + 1)}>Check again</Button>
        <Link href="/patient/payments">View invoices</Link>
      </div>
    </section>
  );
}
