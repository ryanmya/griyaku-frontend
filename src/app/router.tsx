import App from "@/App"
import { createBrowserRouter } from "react-router"

export const router = createBrowserRouter([
  { path: "/", element: <App /> },
  { path: "*", element: <p>404 - Page not found</p> },
])
