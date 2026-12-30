import { Bug, LifeBuoy } from "lucide-react";
import Link from "next/link";
export const metadata = { title: "How can we help?" };
export default function Page() {
  return (
    <section className="info">
      <div className="wrap">
        <span className="tag">Contact</span>
        <h1>How can we help?</h1>
        <p className="lede">
          For questions about the simulation, start with the help center or report a technical issue.
        </p>
        <div className="cards">
          <article className="panel">
            <LifeBuoy className="sheet-icon" />
            <h3 className="mt-5">Using MedRelay</h3>
            <p>Learn how to follow a trip, cancel a request or verify an invoice.</p>
            <Link className="more" href="/faq">
              Read the FAQ →
            </Link>
          </article>
          <article className="panel">
            <Bug className="sheet-icon" />
            <h3 className="mt-5">Technical support</h3>
            <p>
              Include the affected page and error message. Never post medical information, credentials or
              personal details.
            </p>
            <a className="more" href="https://github.com/galibh1/medrelay-backend/issues">
              Project issues ↗
            </a>
          </article>
        </div>
        <div className="start">
          <div>
            <h2>Real emergency?</h2>
            <p>MedRelay does not contact emergency services.</p>
          </div>
          <a className="btn" href="tel:999">
            Call 999 in Bangladesh
          </a>
        </div>
      </div>
    </section>
  );
}
