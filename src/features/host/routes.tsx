import { paths } from "@/lib/paths"
import type { RouteObject } from "react-router"

export const hostRoutes: RouteObject[] = [
  {
    path: paths.hostHome,
    lazy: async () => {
      const module = await import("./pages/host-home-page")
      return { Component: module.default }
    },
  },
]
