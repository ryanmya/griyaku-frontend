import { Link, Navigate } from "react-router"
import { paths } from "@/lib/paths"
import { useAuthStore } from "@/lib/auth"

export default function HostHomePage() {
  const user = useAuthStore((state) => state.user)

  if (!user) {
    return <Navigate to={paths.hostLogin} replace />
  }

  if (user.role !== "TENANT") {
    return <Navigate to={paths.home} replace />
  }

  return (
    <main className="mx-auto min-h-[75svh] max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-muted-foreground">Host dashboard</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
            Welcome, {user.name}
          </h1>
        </div>
        <Link
          to={paths.profile}
          className="inline-flex size-10 items-center justify-center rounded-full border border-border text-sm font-semibold transition-colors hover:bg-muted sm:w-auto sm:gap-2 sm:px-4"
        >
          {user.avatarUrl ? (
            <img
              src={user.avatarUrl}
              alt=""
              className="size-10 rounded-full object-cover sm:size-6"
            />
          ) : (
            <span className="grid size-10 place-items-center rounded-full bg-muted text-xs sm:size-6">
              {user.name.charAt(0).toUpperCase()}
            </span>
          )}
          <span className="hidden sm:inline">{user.name}</span>
        </Link>
      </header>

      <section className="mt-8 rounded-3xl bg-primary p-6 sm:p-8">
        <p className="text-sm font-semibold">Manage your stays</p>
        <h2 className="mt-2 max-w-xl text-2xl leading-tight font-bold tracking-tight sm:text-3xl">
          Keep your accommodation details and availability organized.
        </h2>
        <p className="mt-3 max-w-xl text-sm leading-6 text-primary-foreground/80">
          Add and manage your properties from one place. Listing management will be enabled once
          the backend service is available.
        </p>
      </section>

      <section className="mt-8" aria-labelledby="host-properties-title">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 id="host-properties-title" className="text-xl font-bold tracking-tight">
              Your accommodations
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Manage property details, photos, and availability.
            </p>
          </div>
          <button
            type="button"
            disabled
            title="Listing management is not available yet"
            className="h-10 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground opacity-60"
          >
            Add accommodation
          </button>
        </div>

        <div className="mt-5 grid min-h-64 place-items-center rounded-2xl border border-dashed border-border bg-card px-6 py-10 text-center">
          <div>
            <div
              aria-hidden="true"
              className="mx-auto grid size-14 place-items-center rounded-2xl bg-muted text-2xl text-muted-foreground"
            >
              +
            </div>
            <h3 className="mt-4 font-semibold">Your stays will appear here</h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
              The host dashboard is ready, but creating and managing accommodations requires the
              listing API, which is not available yet.
            </p>
          </div>
        </div>
      </section>
    </main>
  )
}
