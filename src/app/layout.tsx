import "./globals.css";
import "./design.css";
import { Activity } from "lucide-react";
import Link from "next/link";
import { Providers } from "@/components/providers";
export const metadata = {
  title: { default: "MedRelay | Emergency Ambulance Dispatch", template: "%s | MedRelay" },
  description:
    "Practice ambulance dispatch, patient transport and hospital handoff in a coursework simulation.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Providers>
          <main>{children}</main>
          <footer>
            <div className="wrap">
              <div className="row justify-between">
                <Link className="brand" href="/">
                  <Activity />
                  MedRelay
                </Link>
                <div className="row">
                  <Link href="/services">Services</Link>
                  <Link href="/about">About</Link>
                  <Link href="/faq">FAQ</Link>
                  <Link href="/contact">Contact</Link>
                </div>
              </div>
              <div className="footline">
                Coursework simulation only. For real emergencies in Bangladesh call{" "}
                <a href="tel:999">999</a>.
              </div>
            </div>
          </footer>
        </Providers>
      </body>
    </html>
  );
}
