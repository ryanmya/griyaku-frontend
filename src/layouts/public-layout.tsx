import { Outlet, useMatches } from "react-router"
import GuestMobileNav from "@/layouts/guest-mobile-nav"
import SiteFooter from "@/layouts/site-footer"

type RouteHandle = { hideMobileNav?: boolean; title?: string; hideMobileFooter?: boolean }

export default function PublicLayout() {
  const hideNav = useMatches().some((m) => (m.handle as RouteHandle | undefined)?.hideMobileNav)
  const hideFoot = useMatches().some((m) => (m.handle as RouteHandle | undefined)?.hideMobileFooter)
  return (
    <div className="min-h-svh bg-background">
      <Outlet />
      {!hideFoot && <SiteFooter />}
      {!hideNav && <GuestMobileNav />}
    </div>
  )
}
