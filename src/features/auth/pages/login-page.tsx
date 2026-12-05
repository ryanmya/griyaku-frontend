import { useEffect, useRef, useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { Link } from "react-router"
import { z } from "zod"
import { env } from "@/lib/env"
import { paths } from "@/lib/paths"

type GoogleCredentialResponse = {
  credential: string
  clientId?: string
  select_by?: string
}

type GoogleIdentityServices = {
  accounts: {
    id: {
      initialize: (options: {
        client_id: string
        use_fedcm_for_prompt?: boolean
        callback: (response: GoogleCredentialResponse) => void
        error_callback?: (error: { type: string }) => void
      }) => void
      renderButton: (
        parent: HTMLElement,
        options: {
          theme: "outline"
          size: "large"
          shape: "pill"
          text: "continue_with"
          width: number
          locale: "en"
        },
      ) => void
    }
  }
}

declare global {
  interface Window {
    google?: GoogleIdentityServices
  }
}

let googleScriptPromise: Promise<void> | undefined

function loadGoogleIdentityServices() {
  if (window.google?.accounts.id) {
    return Promise.resolve()
  }

  if (!googleScriptPromise) {
    googleScriptPromise = new Promise((resolve, reject) => {
      const script = document.createElement("script")
      script.src = "https://accounts.google.com/gsi/client"
      script.async = true
      script.onload = () => resolve()
      script.onerror = () => {
        googleScriptPromise = undefined
        reject(new Error("Failed to load Google Identity Services"))
      }
      document.head.appendChild(script)
    })
  }

  return googleScriptPromise
}

const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Email is required")
    .pipe(z.email("Enter a valid email address")),
  password: z.string().min(1, "Password is required"),
})

type LoginFormValues = z.infer<typeof loginSchema>

function LoginPage({ accountType = "customer" }: { accountType?: "customer" | "host" }) {
  const [message, setMessage] = useState("")
  const googleButtonRef = useRef<HTMLDivElement>(null)
  const isHost = accountType === "host"
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  })

  useEffect(() => {
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID?.trim()
    if (!clientId) {
      setMessage("Google sign-in is unavailable. Configure VITE_GOOGLE_CLIENT_ID.")
      return
    }

    let active = true
    let handleResize: (() => void) | undefined

    loadGoogleIdentityServices()
      .then(() => {
        if (!active) return

        const button = googleButtonRef.current
        const googleIdentity = window.google?.accounts.id

        if (!button || !googleIdentity) {
          throw new Error("Google Identity Services did not initialize")
        }

        googleIdentity.initialize({
          client_id: clientId,
          use_fedcm_for_prompt: false,
          callback: (response) => {
            console.log("Google sign-in response received:", response)
            if (response.credential) {
              setMessage("Google sign-in response received. Check the browser console.")
            }
          },
          error_callback: (error) => {
            console.error("Google Auth Error Callback:", error)
          },
        })

        const renderResponsiveButton = () => {
          const measuredWidth = Math.floor(button.getBoundingClientRect().width)
          const width = Math.max(120, Math.min(measuredWidth, 400))
          button.replaceChildren()
          googleIdentity.renderButton(button, {
            theme: "outline",
            size: "large",
            shape: "pill",
            text: "continue_with",
            width,
            locale: "en",
          })
        }

        renderResponsiveButton()
        handleResize = renderResponsiveButton
        window.addEventListener("resize", handleResize)
      })
      .catch((error: unknown) => {
        if (!active) return
        console.error("Google Identity Services failed to load:", error)
        setMessage("Google sign-in could not be loaded. Please try again later.")
      })

    return () => {
      active = false
      if (handleResize) {
        window.removeEventListener("resize", handleResize)
      }
    }
  }, [])

  return (
    <main className="flex min-h-[65svh] items-center justify-center px-4 py-10">
      <section className="w-full max-w-md rounded-3xl border border-border bg-background p-6 shadow-sm sm:p-8">
        <h1 className="text-2xl font-bold tracking-tight">
          {isHost ? "Log in or sign up as a host" : "Log in or sign up"}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Continue with your email and password.
        </p>

        <form
          className="mt-6 space-y-4"
          noValidate
          onSubmit={handleSubmit(() => {
            setMessage("Email sign-in is not connected yet.")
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

          <button
            type="submit"
            className="h-11 w-full rounded-full bg-primary text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/85"
          >
            Continue
          </button>
        </form>

        <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground">
          <span className="h-px flex-1 bg-border" />
          <span>or</span>
          <span className="h-px flex-1 bg-border" />
        </div>

        <div
          ref={googleButtonRef}
          className="flex h-11 w-full min-w-0 items-center justify-center"
        />

        {message && (
          <p role="status" className="mt-4 text-center text-sm text-muted-foreground">
            {message}
          </p>
        )}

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
            {isHost ? "Log in as a guest" : "Become a host?"}
          </Link>
        </p>
      </section>
    </main>
  )
}

export default LoginPage

export function HostLoginPage() {
  return <LoginPage accountType="host" />
}
