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
    path: paths.forgotPassword,
    lazy: async () => {
      const module = await import("./pages/forgot-password-page")
      return { Component: module.default }
    },
  },
  {
    path: paths.hostForgotPassword,
    lazy: async () => {
      const module = await import("./pages/forgot-password-page")
      return { Component: module.HostForgotPasswordPage }
    },
  },
  {
    path: paths.resetPassword,
    lazy: async () => {
      const module = await import("./pages/reset-password-page")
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
  {
    path: paths.emailChangeVerify,
    lazy: async () => {
      const module = await import("./pages/email-change-page")
      return { Component: module.default }
    },
  },
]
