import { paths } from "@/lib/paths"
import type { RouteObject } from "react-router"

export const hostRoutes: RouteObject[] = [
  {
    path: paths.hostAddProperty,
    lazy: async () => {
      const module = await import("./pages/add-property-page")
      return { Component: module.default }
    },
  },
  {
    path: paths.hostPropertyDetails,
    lazy: async () => {
      const module = await import("./pages/property-details-page")
      return { Component: module.default }
    },
  },
  {
    path: paths.hostHome,
    lazy: async () => {
      const module = await import("./pages/host-home-page")
      return { Component: module.default }
    },
  },
]
