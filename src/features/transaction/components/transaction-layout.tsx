import GriyakuLogo from "@/components/shared/griyaku-logo"
import UserMenu from "@/components/shared/user-menu"
import { Button } from "@/components/ui/button"
import { paths } from "@/lib/paths"
import { ArrowLeft02Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { Outlet, useMatches, useNavigate } from "react-router"

export default function TransactionLayout() {
  const matches = useMatches()
  const title = (matches.at(-1)?.handle as { title?: string } | undefined)?.title ?? ""
  const navigate = useNavigate()
  return (
    <div className="flex h-dvh w-full flex-col">
      <div className="fixed top-0 z-20 mb-100 flex w-full items-center justify-between border-b bg-white px-4 py-2 lg:px-40">
        <Button className="hidden lg:inline-flex" onClick={() => navigate(paths.orders)}>
          <HugeiconsIcon icon={ArrowLeft02Icon} />
          <span className="">Kembali</span>
        </Button>
        <Button size={"icon-lg"} className="lg:hidden">
          <HugeiconsIcon icon={ArrowLeft02Icon} />
        </Button>

        <span className="text-2xl font-bold">{title}</span>

        <div className="flex items-center gap-4">
          <GriyakuLogo size="lg" orientation="horizontal" className="hidden lg:block" />
          <GriyakuLogo size="sm" orientation="vertical" className="lg:hidden" />
          <UserMenu />
        </div>
      </div>
      <div className="z-10 mt-20 lg:px-40">
        <Outlet />
      </div>
    </div>
  )
}
