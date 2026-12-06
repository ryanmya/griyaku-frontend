import axios from "axios"
import { zodResolver } from "@hookform/resolvers/zod"
import { useState } from "react"
import { useForm } from "react-hook-form"
import { Link, useSearchParams } from "react-router"
import { paths } from "@/lib/paths"
import { AuthFeedbackMessage } from "../components/auth-feedback-message"
import type { AuthMessageType } from "../components/auth-status-message"
import { useAuthMutations } from "../hooks/use-auth-mutations"
import { completeSignUpSchema, type CompleteSignUpFormValues } from "../schemas"

export default function CompleteSignUpPage() {
  const [searchParams] = useSearchParams()
  const token = searchParams.get("token")?.trim() ?? ""
  const userRole = token.split("-", 1)[0]?.toUpperCase()
  const loginPath = userRole === "TENANT" ? paths.hostLogin : paths.login
  const { completeSignUp, isCompletingSignUp } = useAuthMutations()
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CompleteSignUpFormValues>({
    resolver: zodResolver(completeSignUpSchema),
  })
  const [status, setStatus] = useState<{ message: string; type: AuthMessageType } | null>(
    token ? null : { message: "Verification token is missing from this link.", type: "error" },
  )

  const onSubmit = handleSubmit(async (values) => {
    if (!token) return

    try {
      await completeSignUp({
        token,
        name: values.name,
        password: values.password,
      })
      setStatus({
        message: "Your account has been completed. You can now log in.",
        type: "success",
      })
    } catch (error: unknown) {
      console.error("Completing sign-up failed:", error)
      const errorMessage = axios.isAxiosError<{ message?: string }>(error)
        ? error.response?.data?.message
        : undefined
      setStatus({
        message: errorMessage || "Unable to complete sign-up. Please try again.",
        type: "error",
      })
    }
  })

  return (
    <main className="relative isolate flex min-h-[75svh] items-center justify-center overflow-hidden bg-gradient-to-br from-sky-50 via-background to-indigo-50/70 px-4 py-14 sm:px-6 dark:from-slate-950 dark:via-background dark:to-indigo-950/30">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-8 -left-24 size-72 rounded-full bg-sky-300/20 blur-3xl dark:bg-sky-500/10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 bottom-0 size-80 rounded-full bg-indigo-300/20 blur-3xl dark:bg-indigo-500/10"
      />

      <section className="relative w-full max-w-lg overflow-hidden rounded-[2rem] border border-white/70 bg-background/90 shadow-[0_24px_80px_-32px_rgba(30,64,175,0.28)] backdrop-blur-xl dark:border-white/10">
        <div className="h-1.5 bg-gradient-to-r from-sky-500 via-blue-600 to-indigo-500" />
        <div className="p-7 sm:p-10">
          <div className="mb-8 flex items-center gap-3">
            <div className="grid size-11 place-items-center rounded-2xl bg-primary text-primary-foreground shadow-lg shadow-primary/20">
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                className="size-5"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="m3 11 9-7 9 7" />
                <path d="M5.5 10v9.5h13V10M9 19.5v-6h6v6" />
              </svg>
            </div>
            <div>
              <p className="text-sm font-bold tracking-tight">Griyaku</p>
              <p className="text-xs text-muted-foreground">Your stay starts here</p>
            </div>
          </div>

          <p className="mb-3 text-xs font-bold tracking-[0.18em] text-primary uppercase">
            Account setup
          </p>
          <h1 className="text-3xl font-bold tracking-tight sm:text-[2rem]">
            Complete your account
          </h1>
          <p className="mt-3 max-w-sm text-sm leading-6 text-muted-foreground">
            Add your name and create a password to finish setting up your Griyaku account.
          </p>

          {status && (
            <AuthFeedbackMessage message={status.message} type={status.type} className="mt-7" />
          )}

          {status?.type === "error" && !token ? (
            <Link
              to={paths.home}
              className="mt-7 inline-flex h-12 w-full items-center justify-center rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/20 transition hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none"
            >
              Back to explore
            </Link>
          ) : !status || status.type === "error" ? (
            <form className="mt-7 space-y-5" noValidate onSubmit={onSubmit}>
              <label className="grid gap-2 text-sm font-semibold">
                Full name / Tenant name
                <input
                  {...register("name")}
                  id="name"
                  type="text"
                  autoComplete="name"
                  placeholder="Your name"
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? "name-error" : undefined}
                  className="h-12 rounded-xl border border-input bg-background px-4 font-normal transition outline-none placeholder:text-muted-foreground/60 focus-visible:border-primary focus-visible:ring-4 focus-visible:ring-primary/10 aria-invalid:border-destructive aria-invalid:ring-4 aria-invalid:ring-destructive/10"
                />
                {errors.name && (
                  <span id="name-error" className="text-xs font-normal text-destructive">
                    {errors.name.message}
                  </span>
                )}
              </label>

              <label className="grid gap-2 text-sm font-semibold">
                Create password
                <input
                  {...register("password")}
                  id="password"
                  type="password"
                  autoComplete="new-password"
                  placeholder="Enter a password"
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={errors.password ? "password-error" : undefined}
                  className="h-12 rounded-xl border border-input bg-background px-4 font-normal transition outline-none placeholder:text-muted-foreground/60 focus-visible:border-primary focus-visible:ring-4 focus-visible:ring-primary/10 aria-invalid:border-destructive aria-invalid:ring-4 aria-invalid:ring-destructive/10"
                />
                {errors.password && (
                  <span id="password-error" className="text-xs font-normal text-destructive">
                    {errors.password.message}
                  </span>
                )}
              </label>

              <button
                type="submit"
                disabled={!token || isSubmitting || isCompletingSignUp}
                className="group inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/20 transition hover:-translate-y-0.5 hover:bg-primary/90 hover:shadow-xl hover:shadow-primary/25 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting || isCompletingSignUp
                  ? "Completing your account..."
                  : "Complete sign up"}
                {!isSubmitting && !isCompletingSignUp && (
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="none"
                    className="size-4 transition-transform group-hover:translate-x-0.5"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M5 12h14m-6-6 6 6-6 6" />
                  </svg>
                )}
              </button>
              <p className="text-center text-xs leading-5 text-muted-foreground">
                Your details are used to secure your Griyaku account.
              </p>
            </form>
          ) : (
            <Link
              to={loginPath}
              className="mt-7 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/20 transition hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none"
            >
              Go to login
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                className="size-4"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M5 12h14m-6-6 6 6-6 6" />
              </svg>
            </Link>
          )}
        </div>
      </section>
    </main>
  )
}
