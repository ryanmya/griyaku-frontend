import axios from "axios"
import { zodResolver } from "@hookform/resolvers/zod"
import { useState } from "react"
import { useForm } from "react-hook-form"
import { Link, useSearchParams } from "react-router"
import { FeedbackMessage } from "@/components/feedback/feedback-message"
import type { FeedbackMessageType } from "@/components/feedback/feedback-status-message"
import { paths } from "@/lib/paths"
import { useAuthMutations } from "../hooks/use-auth-mutations"
import { resetPasswordSchema, type ResetPasswordFormValues } from "../schemas"

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams()
  const token = searchParams.get("token")?.trim() ?? ""
  const userRole = token.split("-", 1)[0]?.toUpperCase()
  const loginPath = userRole === "TENANT" ? paths.hostLogin : paths.login
  const [status, setStatus] = useState<{ message: string; type: FeedbackMessageType } | null>(
    token ? null : { message: "Password reset token is missing from this link.", type: "error" },
  )
  const { resetPassword, isResettingPassword } = useAuthMutations()
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
  })

  const onSubmit = handleSubmit(async ({ password }) => {
    if (!token) return

    setStatus(null)
    try {
      const response = await resetPassword({ token, password })
      setStatus({ message: response.data.message, type: "success" })
    } catch (error: unknown) {
      console.error("Password reset failed:", error)
      const errorMessage = axios.isAxiosError<{ message?: string }>(error)
        ? error.response?.data?.message
        : undefined
      setStatus({
        message: errorMessage || "Unable to reset your password. Please try again.",
        type: "error",
      })
    }
  })

  return (
    <main className="flex min-h-[65svh] items-center justify-center px-4 py-10">
      <section className="w-full max-w-md rounded-3xl border border-border bg-background p-6 shadow-sm sm:p-8">
        <h1 className="text-2xl font-bold tracking-tight">Reset your password</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Enter and confirm a new password for your account.
        </p>

        {status && (
          <FeedbackMessage
            message={status.message}
            type={status.type}
            className="mt-4"
          />
        )}

        {status?.type === "success" || !token ? (
          <Link
            to={loginPath}
            className="mt-6 flex h-11 w-full items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/85"
          >
            Go to login
          </Link>
        ) : (
          <form className="mt-4 space-y-4" noValidate onSubmit={onSubmit}>
            <label className="grid gap-1.5 text-sm font-medium">
              New password
              <input
                {...register("password")}
                id="password"
                type="password"
                autoComplete="new-password"
                aria-invalid={Boolean(errors.password)}
                aria-describedby={errors.password ? "password-error" : undefined}
                className="h-11 rounded-xl border border-input bg-background px-3 font-normal outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20"
              />
              {errors.password && (
                <span id="password-error" className="text-xs font-normal text-destructive">
                  {errors.password.message}
                </span>
              )}
            </label>

            <label className="grid gap-1.5 text-sm font-medium">
              Re-type new password
              <input
                {...register("confirmPassword")}
                id="confirmPassword"
                type="password"
                autoComplete="new-password"
                aria-invalid={Boolean(errors.confirmPassword)}
                aria-describedby={errors.confirmPassword ? "confirm-password-error" : undefined}
                className="h-11 rounded-xl border border-input bg-background px-3 font-normal outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20"
              />
              {errors.confirmPassword && (
                <span id="confirm-password-error" className="text-xs font-normal text-destructive">
                  {errors.confirmPassword.message}
                </span>
              )}
            </label>

            <button
              type="submit"
              disabled={isSubmitting || isResettingPassword}
              className="flex h-11 w-full items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/85 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting || isResettingPassword ? "Resetting password..." : "Reset password"}
            </button>
          </form>
        )}
      </section>
    </main>
  )
}
