import { Activity, ArrowRight, ChevronDown } from "lucide-react";
import Link from "next/link";
import { Answers, Services, Start, Steps } from "@/components/guide";
import SampleTrip from "@/components/sample-trip";

export default function Home() {
  return (
    <div className="home">
      <section className="mast">
        <div className="wrap">
          <div className="intro">
            <div className="kicker">
              <Activity size={18} />
              Emergency Ambulance Dispatch
            </div>

            <h1>
              Every second
              <br />
              <em>matters.</em>
            </h1>

            <p>
              Request a pickup and follow every update, from crew assignment to arrival at the hospital.
            </p>

            <div className="row">
              <Link className="btn" href="/patient/request">
                Request ambulance <ArrowRight size={19} />
              </Link>

              <Link className="btn ghost" href="#how-it-works">
                How it works <ChevronDown size={17} />
              </Link>
            </div>

            <small>Practice platform · No real ambulance dispatch</small>
          </div>

          <SampleTrip />
        </div>
      </section>

      <section id="how-it-works" className="wrap chapter">
        <span className="tag">How it works</span>
        <h2>From pickup to handoff</h2>
        <Steps />
      </section>
      <section className="tint">
        <div className="wrap chapter">
          <span className="tag">Ambulance services</span>
          <h2>Three levels of transport</h2>
          <Services />
        </div>
      </section>
      <section className="wrap chapter">
        <div className="questions">
          <div>
            <span className="tag">Help center</span>
            <h2>Common questions</h2>
            <Link className="more" href="/contact">
              Contact the team →
            </Link>
          </div>
          <Answers />
        </div>
        <Start />
      </section>
    </div>
  );
}
