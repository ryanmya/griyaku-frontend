import { useState } from "react"
import axios from "axios"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { Link, Navigate, useNavigate } from "react-router"
import { FeedbackMessage } from "@/components/feedback/feedback-message"
import { paths } from "@/lib/paths"
import { useAuthStore } from "@/lib/auth"
import { GoogleSignInButton } from "../components/google-sign-in-button"
import { useAuthMutations } from "../hooks/use-auth-mutations"
import { createAuthFormSchema, type AuthMode, type AuthFormValues } from "../schemas"

export function LoginPage({ accountType = "customer" }: { accountType?: "customer" | "host" }) {
  const [mode, setMode] = useState<AuthMode>("login")
  const [formMessage, setFormMessage] = useState<{
    text: string
    type: "success" | "error"
  } | null>(null)
  const navigate = useNavigate()
  const user = useAuthStore((state) => state.user)
  const isHost = accountType === "host"
  const { signIn, isSigningIn, signUp, isSigningUp, signInWithGoogle, isGoogleSigningIn } =
    useAuthMutations()
  const authPending = isSigningIn || isSigningUp
  const {
    register,
    handleSubmit,
    clearErrors,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<AuthFormValues>({
    resolver: zodResolver(createAuthFormSchema(mode)),
  })

  if (user) {
    return <Navigate to={user.role === "TENANT" ? paths.hostHome : paths.home} replace />
  }

  return (
    <main className="flex min-h-[65svh] items-center justify-center px-4 py-10">
      <section className="w-full max-w-md rounded-3xl border border-border bg-background p-6 shadow-sm sm:p-8">
        <h1 className="text-2xl font-bold tracking-tight">
          {mode === "login"
            ? isHost
              ? "Log in as a host"
              : "Log in"
            : isHost
              ? "Sign up as a host"
              : "Sign up"}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {mode === "login"
            ? "Continue with your email and password."
            : "Create an account with your email."}
        </p>

        <div
          className="mt-6 grid grid-cols-2 rounded-full bg-muted p-1"
          role="group"
          aria-label="Choose login or sign up"
        >
          {(["login", "signup"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              disabled={isSubmitting || authPending || isGoogleSigningIn}
              aria-pressed={mode === tab}
              className={`h-9 rounded-full text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
                mode === tab
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
              onClick={() => {
                setMode(tab)
                clearErrors()
                setFormMessage(null)
              }}
            >
              {tab === "login" ? "Log in" : "Sign up"}
            </button>
          ))}
        </div>

        {formMessage && (
          <FeedbackMessage
            message={formMessage.text}
            type={formMessage.type}
            className="mt-4"
          />
        )}

        <form
          className="mt-4 space-y-4"
          noValidate
          onSubmit={handleSubmit(async (values) => {
            if (mode === "login") {
              const password = values.password
              if (!password) return

              setFormMessage(null)
              try {
                const response = await signIn({
                  email: values.email,
                  password,
                  role: isHost ? "TENANT" : "USER",
                })
                const role = response.data.data.user?.role
                navigate(role === "TENANT" ? paths.hostHome : paths.home, { replace: true })
              } catch (error: unknown) {
                const errorMessage = axios.isAxiosError<{ message?: string }>(error)
                  ? error.response?.data?.message
                  : undefined
                setFormMessage({
                  text: errorMessage || "Email sign-in failed. Please check your credentials.",
                  type: "error",
                })
              }
              return
            }

            setFormMessage(null)
            try {
              await signUp({
                email: values.email,
                role: isHost ? "TENANT" : "USER",
              })
              reset()
              setFormMessage({
                text: "Sign-up request sent successfully. Check your email to continue.",
                type: "success",
              })
            } catch (error: unknown) {
              const errorMessage = axios.isAxiosError<{ message?: string }>(error)
                ? error.response?.data?.message
                : undefined
              setFormMessage({
                text: errorMessage || "Email sign-up failed. Please try again.",
                type: "error",
              })
            }
          })}
        >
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

          {mode === "login" && (
            <div className="grid gap-1.5">
              <label className="grid gap-1.5 text-sm font-medium">
                Password
                <input
                  {...register("password")}
                  id="password"
                  type="password"
                  autoComplete="current-password"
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
              <Link
                to={isHost ? paths.hostForgotPassword : paths.forgotPassword}
                className="justify-self-end text-sm font-medium text-[#B42318] hover:underline"
              >
                Forget password?
              </Link>
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting || authPending || isGoogleSigningIn}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-full bg-primary text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/85 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting && (
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                className="size-4 animate-spin"
              >
                <circle
                  cx="12"
                  cy="12"
                  r="9"
                  stroke="currentColor"
                  strokeOpacity=".25"
                  strokeWidth="3"
                />
                <path
                  d="M21 12a9 9 0 0 0-9-9"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeWidth="3"
                />
              </svg>
            )}
            {isSubmitting
              ? mode === "login"
                ? "Logging in..."
                : "Signing up..."
              : mode === "login"
                ? "Log in"
                : "Sign up"}
          </button>
        </form>

        <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground">
          <span className="h-px flex-1 bg-border" />
          <span>or</span>
          <span className="h-px flex-1 bg-border" />
        </div>

        <GoogleSignInButton
          disabled={isSubmitting || authPending}
          isLoading={isGoogleSigningIn}
          onCredential={async (response) => {
            const backendResponse = await signInWithGoogle(response)
            const role = backendResponse.data.data.user?.role
            navigate(role === "TENANT" ? paths.hostHome : paths.home, { replace: true })
          }}
        />

        <Link
          to={paths.home}
          className="mt-6 block text-center text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          Back to explore
        </Link>
        <p className="mt-4 text-center text-sm text-muted-foreground">
          {isHost ? "Looking to book? " : ""}
          <Link
            to={isHost ? paths.login : paths.hostLogin}
            className="font-semibold text-foreground underline-offset-4 hover:underline"
          >
            {isHost
              ? mode === "signup"
                ? "Sign up as a guest"
                : "Log in as a guest"
              : "Become a host?"}
          </Link>
        </p>
      </section>
    </main>
  )
}

export default LoginPage
