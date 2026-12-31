type View = "page" | "dashboard" | "records" | "details" | "activity" | "statistics" | "invoice";

function Lines() {
  return (
    <div className="grid gap-3 py-3">
      <div className="h-5 w-2/5 rounded-md bg-slate-200" />
      <div className="h-3 w-4/5 rounded-md bg-slate-100" />
      <div className="h-3 w-3/5 rounded-md bg-slate-100" />
    </div>
  );
}

export default function Skeleton({ view }: { view: View }) {
  const stats = view === "statistics";
  const dashboard = view === "dashboard";
  return (
    <div role="status" className="motion-safe:animate-pulse">
      <span className="sr-only">Loading {view}…</span>
      <div aria-hidden="true" className={dashboard ? "grid gap-8 md:grid-cols-[15rem_1fr]" : ""}>
        {dashboard && <div className="hidden rounded-3xl bg-slate-200 md:block" />}
        <div>
          {(dashboard || view === "page") && <div className="mb-6 h-10 w-1/2 rounded-lg bg-slate-200" />}
          {view === "activity" ? (
            <>
              <Lines />
              <Lines />
            </>
          ) : (
            <div className={stats ? "grid gap-4 sm:grid-cols-2 lg:grid-cols-3" : "grid gap-4"}>
              {(stats || view === "records" || dashboard ? ["first", "second", "third"] : ["first"]).map(
                (key) => (
                  <div className="panel" key={key}>
                    <Lines />
                    {stats && <div className="mt-3 h-32 rounded-lg bg-slate-100" />}
                    {view === "details" && (
                      <>
                        <Lines />
                        <div className="mt-5 h-11 w-36 rounded-lg bg-slate-200" />
                      </>
                    )}
                  </div>
                ),
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
