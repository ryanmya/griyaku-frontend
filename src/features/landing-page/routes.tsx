import { paths } from "@/lib/paths"
import type { RouteObject } from "react-router"

export const landingPageRoutes: RouteObject[] = [
  {
    path: paths.home,
    lazy: async () => {
      const module = await import("./pages/home-page")
      return { Component: module.default }
    },
  },
]
