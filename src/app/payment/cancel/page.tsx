import Link from "next/link";
export default function Page() {
  return (
    <section className="wrap section">
      <h1>Checkout closed</h1>
      <p>Check your invoice before retrying. Closing Checkout does not confirm payment.</p>
      <Link className="btn" href="/patient/payments">
        Review invoices
      </Link>
    </section>
  );
}
