import { Navigate, Outlet } from "react-router"
import { useAuthStore } from "@/lib/auth"
import { paths } from "@/lib/paths"

export function RequireAuth() {
  const user = useAuthStore((state) => state.user)

  if (!user) {
    return <Navigate to={paths.home} replace />
  }

  return <Outlet />
}
