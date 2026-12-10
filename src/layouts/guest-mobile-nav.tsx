import { useEffect, useState } from "react"
import { useLocation, useNavigate } from "react-router"
import { useAuthStore } from "@/lib/auth"
import { paths } from "@/lib/paths"

type GuestNavItem = "Explore" | "Bookings" | "Profile"

function GuestNavIcon({ item }: { item: GuestNavItem }) {
  const common = {
    "aria-hidden": true as const,
    className: "size-[17px]",
    fill: "none",
    stroke: "currentColor",
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    strokeWidth: 1.7,
    viewBox: "0 0 24 24",
  }

  if (item === "Explore") {
    return (
      <svg {...common}>
        <circle cx="10.8" cy="10.8" r="6.3" />
        <path d="m15.4 15.4 4.1 4.1" />
      </svg>
    )
  }

  if (item === "Bookings") {
    return (
      <svg {...common}>
        <rect x="5" y="3" width="14" height="18" rx="2" />
        <path d="M9 8h6m-6 4h6m-6 4h4" />
      </svg>
    )
  }

  return (
    <svg {...common}>
      <circle cx="12" cy="8" r="3.5" />
      <path d="M4.5 20a7.5 7.5 0 0 1 15 0" />
    </svg>
  )
}

export default function GuestMobileNav() {
  const user = useAuthStore((state) => state.user)
  const location = useLocation()
  const navigate = useNavigate()
  const [activeItem, setActiveItem] = useState<GuestNavItem>("Explore")
  const [avatarLoadFailed, setAvatarLoadFailed] = useState(false)

  useEffect(() => {
    setActiveItem(location.pathname === paths.profile ? "Profile" : "Explore")
  }, [location.pathname])

  useEffect(() => {
    setAvatarLoadFailed(false)
  }, [user?.avatarUrl])

  if (
    user?.role === "TENANT" ||
    location.pathname === paths.login ||
    location.pathname === paths.hostLogin ||
    location.pathname === paths.verifyEmail
  ) {
    return null
  }

  const items: GuestNavItem[] = ["Explore", "Bookings", "Profile"]

  return (
    <nav
      aria-label="Guest navigation"
      className="fixed inset-x-0 bottom-0 z-30 flex h-[60px] items-center justify-around border-t border-border bg-card px-4 pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      {items.map((item) => {
        const selected = activeItem === item
        return (
          <button
            key={item}
            type="button"
            aria-current={selected ? "page" : undefined}
            onClick={() => {
              setActiveItem(item)
              if (item === "Explore") navigate(paths.home)
              if (item === "Profile") navigate(user ? paths.profile : paths.login)
            }}
            className={`flex min-w-16 flex-col items-center gap-1 text-[9px] transition-colors ${
              selected ? "font-semibold text-accent-foreground" : "text-muted-foreground"
            }`}
          >
            {item === "Profile" && user?.avatarUrl && !avatarLoadFailed ? (
              <img
                src={user.avatarUrl}
                alt=""
                className="size-[17px] rounded-full object-cover"
                onError={() => setAvatarLoadFailed(true)}
              />
            ) : (
              <GuestNavIcon item={item} />
            )}
            {item === "Profile" && !user ? "Log in" : item}
          </button>
        )
      })}
    </nav>
  )
}
