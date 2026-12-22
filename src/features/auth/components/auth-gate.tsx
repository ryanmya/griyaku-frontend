import axios from "axios"
import { useEffect, type ReactNode } from "react"
import PageLoader from "@/components/shared/page-loader"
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

    return <PageLoader label="Restoring session" />
  }

  return children
}
