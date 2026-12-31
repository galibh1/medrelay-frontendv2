import { ArrowLeft, MapPinOff } from "lucide-react";
import Link from "next/link";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <section className="wrap section text-center">
      <div className="mx-auto max-w-xl py-12">
        <MapPinOff className="mx-auto mb-6 text-rose-700" size={48} aria-hidden />
        <span className="font-bold tracking-widest text-rose-700">404</span>
        <h1 className="my-4 text-4xl font-bold tracking-tight">Page not found</h1>
        <p className="mb-8 text-slate-600">
          Check the address or return to MedRelay to find the page you need.
        </p>
        <Link className="btn" href="/">
          <ArrowLeft size={18} aria-hidden /> Back to home
        </Link>
      </div>
    </section>
  );
}
