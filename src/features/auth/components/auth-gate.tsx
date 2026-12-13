import axios from "axios"
import { useEffect, type ReactNode } from "react"
import { getAuthCredential, refreshAuth } from "../api"
import { getAccessToken, useAuthStore } from "@/lib/auth"

let restoreRequest: Promise<void> | null = null

function restoreAuthSession() {
  if (!restoreRequest) {
    restoreRequest = refreshAuth()
      .then(async (response) => {
        const accessToken = getAccessToken(response.data.data)
        useAuthStore.getState().setAccessToken(accessToken)

        const credentialResponse = await getAuthCredential()
        const credentialData = credentialResponse.data.data
        const user = "user" in credentialData ? credentialData.user : credentialData
        useAuthStore.getState().setUser(user)
      })
      .finally(() => {
        restoreRequest = null
      })
  }

  return restoreRequest
}

export function AuthGate({
  children,
  loadingFallback,
}: {
  children: ReactNode
  loadingFallback?: ReactNode
}) {
  const isInitialized = useAuthStore((state) => state.isInitialized)
  const setInitialized = useAuthStore((state) => state.setInitialized)
  const clearAuth = useAuthStore((state) => state.clearAuth)

  useEffect(() => {
    let active = true

    restoreAuthSession()
      .catch((error: unknown) => {
        if (axios.isAxiosError(error) && error.response?.status === 401) {
          clearAuth()
          return
        }

        clearAuth()
        console.error("Unable to restore the authentication session:", error)
      })
      .finally(() => {
        if (active) setInitialized(true)
      })

    return () => {
      active = false
    }
  }, [clearAuth, setInitialized])

  if (!isInitialized) {
    if (loadingFallback) return <>{loadingFallback}</>

    return (
      <main
        className="mx-auto min-h-svh max-w-6xl animate-pulse px-4 pt-4 sm:px-6 lg:px-8"
        role="status"
        aria-label="Restoring session"
      >
        <div className="flex items-center gap-4">
          <div className="h-12 w-12 shrink-0 rounded-lg bg-muted sm:h-16 sm:w-32" />
          <div className="h-12 flex-1 rounded-full bg-muted" />
          <div className="size-10 shrink-0 rounded-full bg-muted" />
        </div>
        <div className="mt-4 flex gap-3 border-b border-border pb-3">
          {Array.from({ length: 4 }, (_, index) => (
            <div key={index} className="h-8 flex-1 rounded-md bg-muted" />
          ))}
        </div>
        <div className="mt-4 h-32 rounded-[22px] bg-muted sm:h-40" />
        {[0, 1, 2].map((section) => (
          <section key={section} className="mt-6" aria-hidden="true">
            <div className="mb-3 h-5 w-48 rounded bg-muted" />
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {Array.from({ length: 4 }, (_, index) => (
                <div key={index}>
                  <div className="aspect-[1.3] rounded-xl bg-muted" />
                  <div className="mt-2 h-4 w-3/4 rounded bg-muted" />
                  <div className="mt-2 h-3 w-1/2 rounded bg-muted" />
                </div>
              ))}
            </div>
          </section>
        ))}
      </main>
    )
  }

  return children
}
