import { paths } from "@/lib/paths"
import type { RouteObject } from "react-router"

export const authRoutes: RouteObject[] = [
  {
    path: paths.login,
    lazy: async () => {
      const module = await import("./pages/login-page")
      return { Component: module.default }
    },
  },
  {
    path: paths.hostLogin,
    lazy: async () => {
      const module = await import("./pages/host-login-page")
      return { Component: module.default }
    },
  },
  {
    path: paths.verifyEmail,
    lazy: async () => {
      const module = await import("./pages/complete-sign-up-page")
      return { Component: module.default }
    },
  },
]
