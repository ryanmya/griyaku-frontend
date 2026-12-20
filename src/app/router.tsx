import { exampleRoutes } from "@/features/example/routes"
import { authRoutes } from "@/features/auth/routes"
import { landingPageRoutes } from "@/features/landing-page/routes"
import { profileRoutes } from "@/features/profiles/routes"
import { hostRoutes } from "@/features/host/routes"
import { RequireAuth } from "@/features/auth/components/require-auth"
import PublicLayout from "@/layouts/public-layout"
import { createBrowserRouter } from "react-router"
import { transactionRoutes } from "@/features/transaction/routes"

export const router = createBrowserRouter([
  {
    element: <PublicLayout />,
    children: [
      ...authRoutes,
      ...exampleRoutes,
      ...landingPageRoutes,
      {
        element: <RequireAuth />,
        children: [...profileRoutes, ...hostRoutes, ...transactionRoutes],
      },
      { path: "*", element: <p>404 - Page not found</p> },
    ],
  },
])
