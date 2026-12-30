import { Start, Steps } from "@/components/guide";
export const metadata = { title: "One journey, three roles" };
export default function Page() {
  return (
    <section className="info">
      <div className="wrap">
        <span className="tag">About MedRelay</span>
        <h1>One journey, three roles</h1>
        <p className="lede">
          MedRelay is a training platform for ambulance dispatch. Patients, drivers and administrators
          share a case from the first request through the hospital handoff.
        </p>
        <Steps />
        <Start />
      </div>
    </section>
  );
}
