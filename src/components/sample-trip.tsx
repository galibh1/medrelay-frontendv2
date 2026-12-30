"use client";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CircleCheck,
  Hospital,
  MapPin,
  Navigation,
  RadioTower,
  RotateCcw,
  Route,
  UserRound,
} from "lucide-react";
import { useState } from "react";

const stages = [
  [RadioTower, "Crew assigned", "A nearby crew has accepted the request."],
  [Route, "On the way to you", "Your crew is heading to the pickup point."],
  [MapPin, "At pickup", "The crew has reached the pickup location."],
  [UserRound, "Patient on board", "The patient is ready for transfer."],
  [Navigation, "On the way to hospital", "The crew is driving to the chosen hospital."],
  [Hospital, "At hospital", "The crew has reached the hospital."],
  [CircleCheck, "Trip completed", "The hospital team has taken over care."],
] as const;

export default function SampleTrip() {
  const [step, setStep] = useState(0);
  const last = step === stages.length - 1;
  return (
    <section className="sample" aria-label="Sample trip">
      <div className="sampleTop">
        <h2>Follow a sample trip</h2>
        <span>
          Step {step + 1} / {stages.length}
        </span>
      </div>
      <div className="sampleMeter" aria-hidden="true">
        {stages.map(([, name], index) => (
          <span key={name} data-filled={index <= step} />
        ))}
      </div>
      <ol>
        {stages.map(([Icon, title, description], i) => (
          <li key={title} data-done={i < step} aria-current={i === step ? "step" : undefined}>
            <button type="button" onClick={() => setStep(i)}>
              <span className="sampleIcon">{i < step ? <Check size={15} /> : <Icon size={16} />}</span>
              <span>
                {title}
                {i === step && <small>{description}</small>}
              </span>
            </button>
          </li>
        ))}
      </ol>
      <span className="sr-only" aria-live="polite">
        Stage {step + 1}. {stages[step][1]}. {stages[step][2]}
      </span>
      <div className="stageControls">
        <button
          className="backStep"
          aria-label="Previous stage"
          type="button"
          disabled={step === 0}
          onClick={() => setStep(step - 1)}
        >
          <ArrowLeft size={19} />
        </button>
        <button className="btn" type="button" onClick={() => setStep(last ? 0 : step + 1)}>
          {last ? (
            <>
              Replay trip <RotateCcw size={17} />
            </>
          ) : (
            <>
              Next stage <ArrowRight size={17} />
            </>
          )}
        </button>
      </div>
    </section>
  );
}
