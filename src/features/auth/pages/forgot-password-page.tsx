import axios from "axios"
import { zodResolver } from "@hookform/resolvers/zod"
import { useState } from "react"
import { useForm } from "react-hook-form"
import { Link } from "react-router"
import { FeedbackMessage } from "@/components/feedback/feedback-message"
import type { FeedbackMessageType } from "@/components/feedback/feedback-status-message"
import { paths } from "@/lib/paths"
import { useAuthMutations } from "../hooks/use-auth-mutations"
import { forgotPasswordSchema, type ForgotPasswordFormValues } from "../schemas"

function ForgotPasswordPageContent({ isHost }: { isHost: boolean }) {
  const [status, setStatus] = useState<{ message: string; type: FeedbackMessageType } | null>(null)
  const { requestPasswordReset, isRequestingPasswordReset } = useAuthMutations()
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
  })
  const loginPath = isHost ? paths.hostLogin : paths.login

  const onSubmit = handleSubmit(async ({ email }) => {
    setStatus(null)

    try {
      const response = await requestPasswordReset({
        email,
        role: isHost ? "TENANT" : "USER",
      })
      setStatus({ message: response.data.message, type: "success" })
    } catch (error: unknown) {
      console.error("Password reset request failed:", error)
      const errorMessage = axios.isAxiosError<{ message?: string }>(error)
        ? error.response?.data?.message
        : undefined
      setStatus({
        message: errorMessage || "Unable to send a password reset email. Please try again.",
        type: "error",
      })
    }
  })

  return (
    <main className="flex min-h-[65svh] items-center justify-center px-4 py-10">
      <section className="w-full max-w-md rounded-3xl border border-border bg-background p-6 shadow-sm sm:p-8">
        <h1 className="text-2xl font-bold tracking-tight">Forgot password?</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Enter your account email and we&apos;ll send you a link to reset your password.
        </p>

        {status && (
          <FeedbackMessage
            message={status.message}
            type={status.type}
            className="mt-4"
          />
        )}

        <form className="mt-4 space-y-4" noValidate onSubmit={onSubmit}>
          <label className="grid gap-1.5 text-sm font-medium">
            Email
            <input
              {...register("email")}
              id="email"
              type="email"
              autoComplete="email"
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? "email-error" : undefined}
              className="h-11 rounded-xl border border-input bg-background px-3 font-normal outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20"
            />
            {errors.email && (
              <span id="email-error" className="text-xs font-normal text-destructive">
                {errors.email.message}
              </span>
            )}
          </label>

          <button
            type="submit"
            disabled={isSubmitting || isRequestingPasswordReset}
            className="flex h-11 w-full items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/85 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting || isRequestingPasswordReset ? "Sending..." : "Send reset email"}
          </button>
        </form>

        <Link
          to={loginPath}
          className="mt-6 block text-center text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          Back to login
        </Link>
      </section>
    </main>
  )
}

export default function ForgotPasswordPage() {
  return <ForgotPasswordPageContent isHost={false} />
}

export function HostForgotPasswordPage() {
  return <ForgotPasswordPageContent isHost />
}
