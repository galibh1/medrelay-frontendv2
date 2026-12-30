import { Activity, ArrowRight, CirclePlay } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Answers, Services, Start, Steps } from "@/components/guide";
export default function Home() {
  return (
    <div className="home">
      <section className="mast">
        <Image
          className="response"
          src="/response.webp"
          alt=""
          fill
          preload
          sizes="(max-width: 760px) 100vw, 65vw"
        />
        <div className="wrap">
          <div className="intro">
            <div className="kicker">
              <Activity size={18} /> Emergency Ambulance Dispatch
            </div>
            <h1>
              Every second
              <br />
              <em>matters.</em>
            </h1>
            <p>
              Request an ambulance, follow your crew’s progress and track the journey to the hospital.
            </p>
            <div className="row">
              <Link className="btn" href="/patient/request">
                Request ambulance <ArrowRight size={19} />
              </Link>
              <Link className="btn ghost" href="/login">
                <CirclePlay size={19} /> How it works
              </Link>
            </div>
            <small style={{ display: "block", marginTop: 16, color: "#cbd5e1", fontSize: 13 }}>
              Practice platform · No real ambulance dispatch
            </small>
          </div>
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
