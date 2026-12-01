function Placeholder({ className }: { className: string }) {
  return <div className={`animate-pulse rounded-lg bg-muted ${className}`} />;
}

function DetailCardSkeleton({ contact = false }: { contact?: boolean }) {
  return (
    <section
      className="rounded-2xl border bg-card p-5 shadow-sm sm:p-6"
      aria-hidden="true"
    >
      <Placeholder className="h-6 w-52" />
      <Placeholder className="mt-2 h-4 w-72 max-w-full" />

      {contact ? (
        <div className="mt-6 space-y-3">
          <div className="flex items-center gap-3 rounded-xl border p-4">
            <Placeholder className="size-10 shrink-0 rounded-full" />
            <div className="flex-1 space-y-2">
              <Placeholder className="h-4 w-36" />
              <Placeholder className="h-3 w-28" />
            </div>
          </div>
          <div className="rounded-xl border p-4">
            <Placeholder className="h-3 w-24" />
            <Placeholder className="mt-3 h-4 w-52 max-w-full" />
            <Placeholder className="mt-3 h-3 w-40" />
          </div>
        </div>
      ) : (
        <>
          <div className="mt-6 space-y-2">
            <Placeholder className="h-4 w-full" />
            <Placeholder className="h-4 w-11/12" />
            <Placeholder className="h-4 w-4/5" />
          </div>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="flex gap-3 rounded-xl border p-4">
                <Placeholder className="size-9 shrink-0" />
                <div className="flex-1 space-y-2">
                  <Placeholder className="h-3 w-24" />
                  <Placeholder className="h-4 w-32 max-w-full" />
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </section>
  );
}

export default function Loading() {
  return (
    <main
      className="min-h-full bg-muted/30 px-4 py-6 sm:px-6 sm:py-8 lg:px-8"
      aria-busy="true"
      aria-label="Loading organization details"
    >
      <div className="mx-auto max-w-6xl space-y-6">
        <Placeholder className="h-5 w-36" />

        <section className="flex min-h-60 flex-col justify-between gap-8 rounded-3xl border bg-slate-950 p-6 shadow-sm sm:min-h-64 sm:p-9">
          <div className="flex items-center justify-between gap-3">
            <Placeholder className="h-8 w-32 rounded-full bg-slate-700" />
            <Placeholder className="h-8 w-28 rounded-full bg-slate-700" />
          </div>
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end">
            <Placeholder className="size-16 rounded-2xl bg-slate-700 sm:size-20" />
            <div className="flex-1 space-y-3">
              <Placeholder className="h-3 w-24 bg-slate-700" />
              <Placeholder className="h-9 w-72 max-w-full bg-slate-700" />
              <Placeholder className="h-4 w-40 bg-slate-700" />
            </div>
          </div>
        </section>

        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(280px,0.8fr)]">
          <DetailCardSkeleton />
          <DetailCardSkeleton contact />
        </div>
      </div>
    </main>
  );
}
