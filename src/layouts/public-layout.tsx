import { Outlet } from "react-router"
import GuestMobileNav from "@/layouts/guest-mobile-nav"
import SiteFooter from "@/layouts/site-footer"

export default function PublicLayout() {
  return (
    <div className="min-h-svh bg-background">
      <Outlet />
      <SiteFooter />
      <GuestMobileNav />
    </div>
  )
}
