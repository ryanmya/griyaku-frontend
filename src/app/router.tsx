import App from "@/App"
import { exampleRoutes } from "@/features/example/routes"
import PublicLayout from "@/layouts/public-layout"
import { createBrowserRouter } from "react-router"

export const router = createBrowserRouter([
  { path: "*", element: <p>404 - Page not found</p> },
  { element: <PublicLayout />, children: [...exampleRoutes, { path: "/", element: <App /> }] },
])
