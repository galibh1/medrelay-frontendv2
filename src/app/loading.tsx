export default function Loading() {
  return (
    <section className="wrap section animate-pulse" aria-busy="true">
      <p>Loading MedRelay…</p>
      <div className="panel h-48" />
    </section>
  );
}
