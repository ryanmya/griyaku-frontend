import axios from "axios"
import { useEffect, useRef, useState } from "react"
import { Link, useSearchParams } from "react-router"
import { FeedbackMessage } from "@/components/feedback/feedback-message"
import type { FeedbackMessageType } from "@/components/feedback/feedback-status-message"
import { useAuthStore } from "@/lib/auth"
import { paths } from "@/lib/paths"
import { signOut, verifyEmailChange } from "../api"

export default function EmailChangePage() {
  const [searchParams] = useSearchParams()
  const token = searchParams.get("token")?.trim() ?? ""
  const clearAuth = useAuthStore((state) => state.clearAuth)
  const user = useAuthStore((state) => state.user)
  const hasStartedVerification = useRef(false)
  const [status, setStatus] = useState<{
    message: string
    type: FeedbackMessageType
  } | null>(
    token ? null : { message: "Email change token is missing from this link.", type: "error" },
  )

  useEffect(() => {
    if (!token || hasStartedVerification.current) return
    hasStartedVerification.current = true

    const verify = async () => {
      try {
        const response = await verifyEmailChange(token)
        let signOutError = false
        if (user) {
          try {
            await signOut()
          } catch (error: unknown) {
            console.error("Sign out after email verification failed:", error)
            signOutError = true
          }
        }
        clearAuth()
        setStatus({
          message: signOutError
            ? `${response.data.message || "Your new email address has been verified."} Your session was cleared on this device, but sign out could not be completed on the server. Please sign in again.`
            : `${response.data.message || "Your new email address has been verified."} Please sign in again.`,
          type: signOutError ? "error" : "success",
        })
      } catch (error: unknown) {
        console.error("Email change verification failed:", error)
        const errorMessage = axios.isAxiosError<{ message?: string }>(error)
          ? error.response?.data?.message
          : undefined
        setStatus({
          message: errorMessage || "Unable to verify your new email address. Please try again.",
          type: "error",
        })
      }
    }

    void verify()
  }, [clearAuth, token, user])

  return (
    <main className="flex min-h-[65svh] items-center justify-center px-4 py-10">
      <section className="w-full max-w-md rounded-3xl border border-border bg-background p-6 shadow-sm sm:p-8">
        <h1 className="text-2xl font-bold tracking-tight">Verify your new email</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          We&apos;re confirming the new email address linked to your account.
        </p>

        {status ? (
          <FeedbackMessage
            message={status.message}
            type={status.type}
            className="mt-4"
          />
        ) : (
          <p role="status" className="mt-4 text-sm text-muted-foreground">
            Verifying your email address...
          </p>
        )}

        {status && (
          <Link
            to={paths.login}
            className="mt-6 flex h-11 w-full items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/85"
          >
            Go to login
          </Link>
        )}
      </section>
    </main>
  )
}
