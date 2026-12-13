export function HostHomeSkeleton() {
  return (
    <main
      role="status"
      aria-label="Loading host properties"
      className="mx-auto min-h-[75svh] max-w-6xl animate-pulse px-4 py-8 sm:px-6 lg:px-8"
    >
      <span className="sr-only">Loading host properties</span>
      <header className="flex items-start justify-between gap-3 sm:items-center sm:gap-4">
        <div className="min-w-0 flex-1">
          <div className="h-4 w-24 rounded bg-muted" />
          <div className="mt-2 h-8 w-56 max-w-full rounded-lg bg-muted sm:h-9 sm:w-72" />
          <div className="mt-3 h-4 w-64 max-w-full rounded bg-muted" />
          <div className="mt-3 h-6 w-40 rounded-full bg-muted" />
        </div>
        <div className="size-10 shrink-0 rounded-full bg-muted" />
      </header>

      <section
        aria-hidden="true"
        className="mt-7 grid gap-3 sm:grid-cols-3"
      >
        {[0, 1, 2].map((item) => (
          <div key={item} className="rounded-2xl border border-border bg-card p-4 sm:p-5">
            <div className="h-4 w-24 rounded bg-muted" />
            <div className="mt-4 flex items-end justify-between">
              <div className="h-8 w-12 rounded bg-muted" />
              <div className="h-3 w-28 rounded bg-muted" />
            </div>
          </div>
        ))}
      </section>

      <section aria-hidden="true" className="mt-8">
        <div className="flex gap-5 border-b border-border pb-3">
          <div className="h-8 w-24 rounded bg-muted" />
          <div className="h-8 w-24 rounded bg-muted" />
          <div className="h-8 w-36 rounded bg-muted" />
        </div>

        <div className="mt-6 grid gap-3 rounded-2xl border border-border bg-card p-4 sm:grid-cols-[1fr_200px_190px]">
          <div className="h-14 rounded-xl bg-muted" />
          <div className="h-14 rounded-xl bg-muted" />
          <div className="h-14 rounded-xl bg-muted" />
        </div>

        <div className="mt-5 grid gap-4 lg:grid-cols-2">
          {[0, 1].map((item) => (
            <div key={item} className="overflow-hidden rounded-2xl border border-border bg-card">
              <div className="h-40 bg-muted" />
              <div className="space-y-3 p-5">
                <div className="h-5 w-48 max-w-full rounded bg-muted" />
                <div className="h-4 w-28 rounded bg-muted" />
                <div className="h-10 rounded bg-muted/70" />
                <div className="border-t border-border pt-4">
                  <div className="h-4 w-32 rounded bg-muted" />
                  <div className="mt-2 h-3 w-44 rounded bg-muted" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  )
}
