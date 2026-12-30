"use client";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <section className="wrap section">
      <h1>Unable to load this page</h1>
      <button type="button" className="btn" onClick={reset}>
        Try again
      </button>
    </section>
  );
}
