import { Services, Start } from "@/components/guide";
export const metadata = { title: "Choose a level of care" };
export default function Page() {
  return (
    <section className="info">
      <div className="wrap">
        <span className="tag">Ambulance services</span>
        <h1>Choose a level of care</h1>
        <p className="lede">
          Compare the three vehicle categories used in the simulation. The dispatch team confirms which
          crew can respond.
        </p>
        <Services />
        <Start />
      </div>
    </section>
  );
}
