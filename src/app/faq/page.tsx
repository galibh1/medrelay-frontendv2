import { Answers, Start } from "@/components/guide";
export const metadata = { title: "Frequently asked questions" };
export default function Page() {
  return (
    <section className="info">
      <div className="wrap">
        <span className="tag">Help center</span>
        <h1>Frequently asked questions</h1>
        <p className="lede">Get help with requests, transfers and test payments.</p>
        <Answers />
        <Start />
      </div>
    </section>
  );
}
