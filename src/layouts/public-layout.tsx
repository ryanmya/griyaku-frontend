import { Outlet } from "react-router"
import SiteFooter from "@/layouts/site-footer"

export default function PublicLayout() {
  return (
    <div className="min-h-svh bg-background">
      <Outlet />
      <SiteFooter />
    </div>
  )
}
