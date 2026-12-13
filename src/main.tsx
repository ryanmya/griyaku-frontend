import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { RouterProvider } from "react-router"
import { Providers } from "@/app/providers.tsx"
import { router } from "@/app/router.tsx"
import { AuthGate } from "@/features/auth/components/auth-gate"
import { AddPropertySkeleton } from "@/features/host/components/add-property-skeleton"
import { HostHomeSkeleton } from "@/features/host/components/host-home-skeleton"
import { paths } from "@/lib/paths"
import "./index.css"

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Providers>
      <AuthGate
        loadingFallback={
          window.location.pathname === paths.hostAddProperty ? (
            <AddPropertySkeleton />
          ) : window.location.pathname === paths.hostHome ? (
            <HostHomeSkeleton />
          ) : undefined
        }
      >
        <RouterProvider router={router} />
      </AuthGate>
    </Providers>
  </StrictMode>,
)
