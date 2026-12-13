export function AddPropertySkeleton() {
  return (
    <main
      role="status"
      aria-label="Loading add property form"
      className="mx-auto min-h-[75svh] max-w-4xl animate-pulse px-4 py-8 sm:px-6 lg:px-8"
    >
      <span className="sr-only">Loading add property form</span>
      <header className="flex items-start justify-between gap-4">
        <div className="flex-1">
          <div className="h-4 w-32 rounded bg-muted" />
          <div className="mt-5 h-8 w-56 max-w-full rounded-lg bg-muted" />
          <div className="mt-3 h-4 w-80 max-w-full rounded bg-muted" />
        </div>
        <div className="size-10 shrink-0 rounded-full bg-muted" />
      </header>

      <div className="mt-5 h-6 w-44 rounded-full bg-muted" />

      <section
        aria-hidden="true"
        className="mt-6 rounded-2xl border border-border bg-card p-5 sm:p-7"
      >
        <div className="h-4 w-12 rounded bg-muted" />
        <div className="mt-2 h-6 w-48 rounded bg-muted" />
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="h-16 rounded-xl bg-muted sm:col-span-2" />
          {[0, 1, 2, 3].map((item) => (
            <div key={item} className="h-16 rounded-xl bg-muted" />
          ))}
          <div className="h-24 rounded-xl bg-muted sm:col-span-2" />
          <div className="h-20 rounded-xl bg-muted sm:col-span-2" />
        </div>
      </section>

      <section
        aria-hidden="true"
        className="mt-6 rounded-2xl border border-border bg-card p-5 sm:p-7"
      >
        <div className="h-4 w-12 rounded bg-muted" />
        <div className="mt-2 h-6 w-32 rounded bg-muted" />
        <div className="mt-6 rounded-2xl border border-border bg-background p-4 sm:p-5">
          <div className="grid gap-4 sm:grid-cols-2">
            {[0, 1, 2, 3].map((item) => (
              <div key={item} className="h-16 rounded-xl bg-muted" />
            ))}
            <div className="h-20 rounded-xl bg-muted sm:col-span-2" />
            <div className="h-20 rounded-xl bg-muted sm:col-span-2" />
          </div>
        </div>
      </section>
    </main>
  )
}