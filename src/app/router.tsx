import { exampleRoutes } from "@/features/example/routes"
import { landingPageRoutes } from "@/features/landing-page/routes"
import PublicLayout from "@/layouts/public-layout"
import { createBrowserRouter } from "react-router"

export const router = createBrowserRouter([
  {
    element: <PublicLayout />,
    children: [
      ...exampleRoutes,
      ...landingPageRoutes,
      { path: "*", element: <p>404 - Page not found</p> },
    ],
  },
])
