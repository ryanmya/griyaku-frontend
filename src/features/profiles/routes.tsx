import { paths } from "@/lib/paths"
import type { RouteObject } from "react-router"

export const profileRoutes: RouteObject[] = [
  {
    path: paths.profile,
    lazy: async () => {
      const module = await import("./pages/profile-page")
      return { Component: module.default }
    },
  },
]
