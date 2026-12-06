import axios from "axios"
import { useEffect, useRef, useState } from "react"
import type { GoogleCredentialResponse } from "../api"
import { AuthFeedbackMessage } from "./auth-feedback-message"
import type { AuthMessageType } from "./auth-status-message"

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

type GoogleSignInButtonProps = {
  disabled: boolean
  isLoading: boolean
  onCredential: (response: GoogleCredentialResponse) => Promise<void>
}

export function GoogleSignInButton({ disabled, isLoading, onCredential }: GoogleSignInButtonProps) {
  const googleButtonRef = useRef<HTMLDivElement>(null)
  const onCredentialRef = useRef(onCredential)
  const [message, setMessage] = useState<{ text: string; type: AuthMessageType } | null>(null)
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID?.trim()

  useEffect(() => {
    onCredentialRef.current = onCredential
  }, [onCredential])

  useEffect(() => {
    if (!clientId) return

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
          callback: async (response) => {
            console.log("Google callback received:", {
              credentialPresent: Boolean(response.credential),
              clientIdPresent: Boolean(response.clientId),
              selectBy: response.select_by,
            })

            if (!response.credential) {
              setMessage({
                text: "Google did not return a sign-in credential. Please try again.",
                type: "error",
              })
              return
            }

            setMessage(null)
            try {
              await onCredentialRef.current(response)
              setMessage({ text: "Google sign-in successful.", type: "success" })
            } catch (error: unknown) {
              console.error("Google sign-in request failed:", error)
              const errorMessage = axios.isAxiosError<{ message?: string }>(error)
                ? error.response?.data?.message
                : undefined
              setMessage({
                text: errorMessage || "Google sign-in failed. Please try again.",
                type: "error",
              })
            }
          },
          error_callback: (error) => {
            console.error("Google Auth Error Callback:", error)
            setMessage({ text: "Google sign-in failed. Please try again.", type: "error" })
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
        setMessage({
          text: "Google sign-in could not be loaded. Please try again later.",
          type: "error",
        })
      })

    return () => {
      active = false
      if (handleResize) {
        window.removeEventListener("resize", handleResize)
      }
    }
  }, [clientId])

  return (
    <>
      <div className="relative">
        <div
          ref={googleButtonRef}
          className={`flex h-11 w-full min-w-0 items-center justify-center ${
            disabled || isLoading ? "pointer-events-none opacity-50" : ""
          }`}
          aria-busy={isLoading}
        />
        {isLoading && (
          <div
            role="status"
            className="absolute inset-0 z-10 flex items-center justify-center gap-2 rounded-full bg-background/90 text-sm font-medium text-muted-foreground backdrop-blur-sm"
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="size-4 animate-spin">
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
            Signing in with Google...
          </div>
        )}
      </div>

      <p className="mt-3 text-center text-xs text-muted-foreground">
        Use Google to log in or sign up.
      </p>
      {!clientId && (
        <AuthFeedbackMessage
          message="Google sign-in is unavailable. Configure VITE_GOOGLE_CLIENT_ID."
          type="error"
          className="mt-2"
        />
      )}
      {message && (
        <AuthFeedbackMessage message={message.text} type={message.type} className="mt-2" />
      )}
    </>
  )
}
