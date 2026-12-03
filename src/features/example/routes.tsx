import { paths } from "@/lib/paths"
import type { RouteObject } from "react-router"

export const exampleRoutes: RouteObject[] = [
  {
    path: paths.components,
    lazy: async () => {
      const module = await import("./pages/components-page")
      return { Component: module.default }
    },
  },
]
