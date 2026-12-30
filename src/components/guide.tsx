import {
  Ambulance,
  ArrowUpRight,
  HeartPulse,
  Hospital,
  MapPinned,
  Plus,
  Stethoscope,
} from "lucide-react";
import Link from "next/link";

const flow = [
  {
    Icon: MapPinned,
    title: "Share your location",
    body: "Enter your pickup address and tell the team what kind of support you need.",
  },
  {
    Icon: Ambulance,
    title: "Meet your crew",
    body: "Dispatch reviews your request and matches you with an available driver nearby.",
  },
  {
    Icon: Hospital,
    title: "Follow the transfer",
    body: "Check each trip update, from pickup to arrival at the selected hospital.",
  },
];
export function Steps() {
  return (
    <div className="steps">
      {flow.map(({ Icon, title, body }, i) => (
        <article key={title}>
          <div className="marker">
            <Icon />
            <small>0{i + 1}</small>
          </div>
          <h3>{title}</h3>
          <p>{body}</p>
        </article>
      ))}
    </div>
  );
}
const levels = [
  { Icon: Plus, name: "Basic", fare: 20, info: "For routine patient transfers with basic assistance." },
  {
    Icon: Stethoscope,
    name: "Advanced",
    fare: 30,
    info: "For journeys requiring additional equipment and monitoring.",
  },
  {
    Icon: HeartPulse,
    name: "ICU",
    fare: 50,
    info: "For critical care transfers with intensive monitoring.",
  },
];
export function Services() {
  return (
    <>
      <div className="levels">
        {levels.map(({ Icon, name, fare, info }) => (
          <article key={name}>
            <Icon size={30} />
            <h3>{name}</h3>
            <p>{info}</p>
            <div>
              <strong>${fare}</strong> USD / trip
            </div>
          </article>
        ))}
      </div>
      <p className="fine">
        Simulation fares only. The assigned vehicle determines the final invoice. Stripe runs in test
        mode.
      </p>
    </>
  );
}
const answers = [
  [
    "Can I book a real ambulance?",
    "No. MedRelay is a coursework simulation. For a real emergency in Bangladesh, call 999.",
  ],
  [
    "How do I follow a request?",
    "Open Emergencies in your patient workspace. When the driver accepts, open Trips to see the latest confirmed stage.",
  ],
  [
    "Can I cancel a request?",
    "Open the emergency and select Cancel emergency. Enter a reason and confirm. Availability depends on the current stage.",
  ],
  [
    "How do I check my payment?",
    "Open Payments in your patient workspace. If confirmation is delayed, check the last checkout again before retrying.",
  ],
];
export function Answers() {
  return (
    <div className="answers">
      {answers.map(([q, a]) => (
        <details key={q}>
          <summary>{q}</summary>
          <p>{a}</p>
        </details>
      ))}
    </div>
  );
}
export function Start() {
  return (
    <div className="start">
      <div>
        <h2>Explore the dispatch system</h2>
        <p>Try the patient, driver or administrator workspace.</p>
      </div>
      <Link href="/login" className="btn">
        Try a demo <ArrowUpRight size={18} />
      </Link>
    </div>
  );
}
