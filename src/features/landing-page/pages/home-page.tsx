import { useEffect, useRef, useState } from "react"
import { Navigate, useNavigate } from "react-router"
import { FieldErrorMessage } from "@/components/feedback/field-error-message"
import { useLandingHome } from "../hooks/use-landing-home"
import type { LandingStay } from "../schemas"
import { paths } from "@/lib/paths"
import { useAuthStore } from "@/lib/auth"

type IconName =
  | "search"
  | "filter"
  | "grid"
  | "home"
  | "building"
  | "guest"
  | "map"
  | "profile"
  | "chevron-left"
  | "chevron-right"

function Icon({ name, className = "size-4" }: { name: IconName; className?: string }) {
  const common = {
    "aria-hidden": true as const,
    className,
    fill: "none",
    stroke: "currentColor",
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    strokeWidth: 1.7,
    viewBox: "0 0 24 24",
  }

  switch (name) {
    case "search":
      return (
        <svg {...common}>
          <circle cx="10.8" cy="10.8" r="6.3" />
          <path d="m15.4 15.4 4.1 4.1" />
        </svg>
      )
    case "filter":
      return (
        <svg {...common}>
          <path d="M4 6h16M7 12h10m-7 6h4" />
        </svg>
      )
    case "grid":
      return (
        <svg {...common}>
          <rect x="4" y="4" width="6" height="6" />
          <rect x="14" y="4" width="6" height="6" />
          <rect x="4" y="14" width="6" height="6" />
          <rect x="14" y="14" width="6" height="6" />
        </svg>
      )
    case "home":
      return (
        <svg {...common}>
          <path d="m3.5 10 8.5-6.5 8.5 6.5v9a1 1 0 0 1-1 1h-5.2v-6.2H9.7V20H4.5a1 1 0 0 1-1-1z" />
        </svg>
      )
    case "building":
      return (
        <svg {...common}>
          <path d="M5 21V4.5A1.5 1.5 0 0 1 6.5 3h11A1.5 1.5 0 0 1 19 4.5V21M3 21h18" />
          <path d="M9 7h.01M15 7h.01M9 11h.01M15 11h.01M9 15h.01M15 15h.01M11 21v-3h2v3" />
        </svg>
      )
    case "guest":
      return (
        <svg {...common}>
          <path d="m4 10 8-6 8 6v10h-5v-6H9v6H4z" />
          <path d="M12 4v4" />
        </svg>
      )
    case "map":
      return (
        <svg {...common}>
          <path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3z" />
          <path d="M9 3v15m6-12v15" />
        </svg>
      )
    case "profile":
      return (
        <svg {...common}>
          <circle cx="12" cy="8" r="3.5" />
          <path d="M4.5 20a7.5 7.5 0 0 1 15 0" />
        </svg>
      )
    case "chevron-left":
      return (
        <svg {...common}>
          <path d="m15 18-6-6 6-6" />
        </svg>
      )
    case "chevron-right":
      return (
        <svg {...common}>
          <path d="m9 18 6-6-6-6" />
        </svg>
      )
  }
}

const categories: { label: string; icon: IconName }[] = [
  { label: "All", icon: "grid" },
  { label: "Villa", icon: "home" },
  { label: "Apartment", icon: "building" },
  { label: "Guest house", icon: "guest" },
]

const priceFormatter = new Intl.NumberFormat("id-ID")

function StayCarousel({
  title,
  items,
  size,
}: {
  title: string
  items: LandingStay[]
  size: "small" | "large"
}) {
  const carousel = useRef<HTMLDivElement>(null)
  const cardsPerPage = size === "small" ? 3 : 1
  const pageCount = Math.ceil(items.length / cardsPerPage)
  const [activePage, setActivePage] = useState(0)
  const [canScrollLeft, setCanScrollLeft] = useState(false)
  const [canScrollRight, setCanScrollRight] = useState(false)
  const cardSize =
    size === "small"
      ? "basis-[calc(30%_-_0.30rem)] sm:basis-[220px]"
      : "basis-[calc(45%_-_0.25rem)] sm:basis-[300px]"

  useEffect(() => {
    const track = carousel.current
    if (!track) return

    const updateScrollButtons = () => {
      setCanScrollLeft(track.scrollLeft > 1)
      setCanScrollRight(track.scrollLeft + track.clientWidth < track.scrollWidth - 1)
    }

    updateScrollButtons()
    window.addEventListener("resize", updateScrollButtons)
    return () => window.removeEventListener("resize", updateScrollButtons)
  }, [items.length])

  const scrollCarousel = (direction: -1 | 1) => {
    const track = carousel.current
    if (!track) return

    track.scrollBy({ left: direction * track.clientWidth * 0.8, behavior: "smooth" })
  }

  return (
    <section id={title.toLowerCase().replaceAll(" ", "-")} aria-label={title} className="mt-5">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-sm font-bold sm:text-base">{title}</h2>
        <div className="hidden gap-2 lg:flex">
          <button
            type="button"
            aria-label={`Scroll ${title} left`}
            disabled={!canScrollLeft}
            onClick={() => scrollCarousel(-1)}
            className="grid size-8 place-items-center rounded-full border border-border bg-background text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Icon name="chevron-left" />
          </button>
          <button
            type="button"
            aria-label={`Scroll ${title} right`}
            disabled={!canScrollRight}
            onClick={() => scrollCarousel(1)}
            className="grid size-8 place-items-center rounded-full border border-border bg-background text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Icon name="chevron-right" />
          </button>
        </div>
      </div>
      <div
        ref={carousel}
        role="region"
        aria-label={`Swipe to browse ${title}`}
        tabIndex={0}
        className="flex snap-x snap-mandatory gap-2 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        onScroll={(event) => {
          const firstCard = event.currentTarget.firstElementChild
          if (firstCard instanceof HTMLElement) {
            const activeCard = Math.round(
              event.currentTarget.scrollLeft / (firstCard.offsetWidth + 8),
            )
            setActivePage(Math.min(pageCount - 1, Math.floor(activeCard / cardsPerPage)))
          }
          setCanScrollLeft(event.currentTarget.scrollLeft > 1)
          setCanScrollRight(
            event.currentTarget.scrollLeft + event.currentTarget.clientWidth <
              event.currentTarget.scrollWidth - 1,
          )
        }}
      >
        {items.map((stay) => (
          <article
            key={stay.name}
            className={`min-w-0 shrink-0 snap-start ${cardSize}`}
          >
            <div
              role="img"
              aria-label={`Preview photo of ${stay.name}`}
              className={`relative overflow-hidden ${
                size === "small"
                  ? "aspect-[1.3] rounded-xl"
                  : "aspect-[1.4] rounded-2xl sm:aspect-[1.2]"
              }`}
              style={{ backgroundColor: stay.placeholderColor }}
            >
              <span
                className={`absolute top-1 left-1 rounded-full bg-background px-1.5 py-0.5 font-medium text-accent-foreground sm:top-2 sm:left-2 sm:px-2 sm:py-1 ${
                  size === "small" ? "text-[7px] sm:text-[9px]" : "text-[8px] sm:text-[10px]"
                }`}
              >
                Holiday rate
              </span>
            </div>

            <div
              className={`mt-1 space-y-0.5 sm:mt-2 ${
                size === "small" ? "text-[9px] sm:text-xs" : "text-[10px] sm:text-sm"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="truncate font-semibold">{stay.location}</h3>
                <span
                  className={`shrink-0 text-muted-foreground ${
                    size === "small" ? "text-[7px] sm:text-[9px]" : "text-[8px] sm:text-[10px]"
                  }`}
                >
                  {stay.reviewCount} reviews
                </span>
              </div>
              <p className="truncate text-muted-foreground">
                {stay.name} · {stay.type}
              </p>
              <p>
                <span className="font-bold text-price">Rp {priceFormatter.format(stay.price)}</span>
                <span className="block text-muted-foreground sm:inline">/ night</span>
              </p>
            </div>
          </article>
        ))}
      </div>

      <div className="mt-1 flex justify-center gap-1.5 sm:hidden">
        {Array.from({ length: pageCount }, (_, index) => (
          <button
            key={index}
            type="button"
            aria-label={`View ${title} page ${index + 1}`}
            aria-pressed={index === activePage}
            onClick={() =>
              carousel.current?.children[index * cardsPerPage]?.scrollIntoView({
                behavior: "smooth",
                block: "nearest",
                inline: "start",
              })
            }
            className={`size-[5px] rounded-full ${
              index === activePage ? "bg-foreground" : "bg-muted-foreground/40"
            }`}
          />
        ))}
      </div>
    </section>
  )
}

export default function HomePage() {
  const authUser = useAuthStore((state) => state.user)
  const [avatarLoadFailed, setAvatarLoadFailed] = useState(false)
  const isLoggedIn = authUser !== null
  const accountLabel = isLoggedIn ? "You" : "Log in"
  const navigate = useNavigate()
  const [selectedCategory, setSelectedCategory] = useState("All")
  const [accountMenuOpen, setAccountMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [city, setCity] = useState("")
  const [checkIn, setCheckIn] = useState("")
  const [checkOut, setCheckOut] = useState("")
  const [dateRangeError, setDateRangeError] = useState("")
  const [guestCount, setGuestCount] = useState(1)
  const { data, isPending, isError, error } = useLandingHome()

  if (authUser?.role === "TENANT") {
    return <Navigate to={paths.hostHome} replace />
  }

  const handleAccountClick = () => {
    if (!isLoggedIn) {
      setAccountMenuOpen((open) => !open)
      return
    }

    navigate(paths.profile)
  }

  if (isPending) {
    return <p className="p-6 text-sm text-muted-foreground">Loading home page...</p>
  }

  if (isError) {
    return (
      <p role="alert" className="p-6 text-sm text-destructive">
        Unable to load home page: {error.message}
      </p>
    )
  }

  if (!data) {
    return (
      <p role="alert" className="p-6 text-sm text-destructive">
        Home page data is unavailable.
      </p>
    )
  }

  return (
    <div className="min-h-svh bg-background pb-20 text-foreground">
      <header className="mx-auto max-w-6xl px-4 pt-4 sm:px-6 lg:px-8">
        <div className="relative flex items-center gap-2 sm:gap-4">
          <picture className="block h-12 w-12 shrink-0 sm:h-16 sm:w-32">
            <source media="(min-width: 640px)" srcSet="/Griyaku_Horizontal.png" />
            <img
              src="/Griyaku_Vertikal.png"
              alt="Griyaku"
              className="h-full w-full rounded-md bg-white object-contain mix-blend-multiply"
            />
          </picture>
          <div className="relative min-w-0 flex-1">
            <form
              noValidate
              className="flex h-12 items-center gap-3 rounded-full border border-border bg-card px-3.5"
              onClick={() => setSearchOpen(true)}
              onSubmit={(event) => {
                event.preventDefault()
                setSearchOpen(true)
              }}
            >
              <Icon name="search" className="size-[18px] shrink-0" />
              <label className="min-w-0 flex-1 leading-tight">
                <span className="sr-only">Search destination</span>
                <input
                  type="search"
                  placeholder="Where to?"
                  value={city}
                  onChange={(event) => setCity(event.target.value)}
                  onFocus={() => setSearchOpen(true)}
                  className="w-full bg-transparent text-[13px] font-semibold outline-none placeholder:text-foreground"
                />
                <span className="block truncate text-[10px] text-muted-foreground">
                  {city || "City"} ·{" "}
                  {checkIn && checkOut ? `${checkIn} – ${checkOut}` : "dates"} · {guestCount}{" "}
                  {guestCount === 1 ? "guest" : "guests"}
                </span>
              </label>
              <button
                type="button"
                aria-label="Toggle search filters"
                aria-expanded={searchOpen}
                onClick={(event) => {
                  event.stopPropagation()
                  setSearchOpen((open) => !open)
                }}
                className="grid size-9 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground transition-colors hover:bg-primary/85"
              >
                <Icon name="filter" className="size-[17px]" />
              </button>
            </form>
            {searchOpen && (
              <form
                noValidate
                className="absolute top-[calc(100%+8px)] left-0 z-30 w-full rounded-2xl border border-border bg-background p-4 shadow-lg sm:right-0 sm:left-auto sm:w-96"
                onSubmit={(event) => {
                  event.preventDefault()
                  if (checkIn && checkOut && checkOut < checkIn) {
                    setDateRangeError("Check-out must be on or after check-in.")
                    return
                  }
                  setDateRangeError("")
                  setSearchOpen(false)
                }}
              >
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-sm font-semibold">Search stays</h2>
                  <button
                    type="button"
                    aria-label="Close search filters"
                    onClick={() => setSearchOpen(false)}
                    className="rounded-full px-2 py-1 text-sm text-muted-foreground hover:bg-muted hover:text-foreground"
                  >
                    ×
                  </button>
                </div>
                <label className="grid gap-1 text-xs font-medium">
                  City
                  <input
                    type="text"
                    placeholder="Where are you going?"
                    value={city}
                    onChange={(event) => setCity(event.target.value)}
                    className="h-10 rounded-lg border border-input bg-background px-3 text-sm font-normal outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30"
                  />
                </label>
                <fieldset className="mt-3">
                  <legend className="mb-1 text-xs font-medium">Dates</legend>
                  <div className="grid grid-cols-2 gap-2">
                    <label className="grid gap-1 text-[10px] text-muted-foreground">
                      Check-in
                      <input
                        type="date"
                        value={checkIn}
                        onChange={(event) => {
                          setCheckIn(event.target.value)
                          setDateRangeError("")
                        }}
                        className="h-10 min-w-0 rounded-lg border border-input bg-background px-2 text-xs text-foreground outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30"
                      />
                    </label>
                    <label className="grid gap-1 text-[10px] text-muted-foreground">
                      Check-out
                      <input
                        type="date"
                        min={checkIn || undefined}
                        value={checkOut}
                        aria-invalid={Boolean(dateRangeError)}
                        aria-describedby={dateRangeError ? "checkout-date-error" : undefined}
                        onChange={(event) => {
                          setCheckOut(event.target.value)
                          setDateRangeError("")
                        }}
                        className="h-10 min-w-0 rounded-lg border border-input bg-background px-2 text-xs text-foreground outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20"
                      />
                      <FieldErrorMessage id="checkout-date-error" message={dateRangeError} />
                    </label>
                  </div>
                </fieldset>
                <label className="mt-3 grid gap-1 text-xs font-medium">
                  Guests
                  <input
                    type="number"
                    min={1}
                    value={guestCount}
                    onChange={(event) => setGuestCount(Math.max(1, Number(event.target.value)))}
                    className="h-10 rounded-lg border border-input bg-background px-3 text-sm font-normal outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30"
                  />
                </label>
                <button
                  type="submit"
                  className="mt-4 h-10 w-full rounded-full bg-primary text-sm font-semibold text-primary-foreground hover:bg-primary/85"
                >
                  Search
                </button>
              </form>
            )}
          </div>
          <button
            type="button"
            aria-label={accountLabel}
            aria-expanded={!isLoggedIn ? accountMenuOpen : undefined}
            aria-haspopup={!isLoggedIn ? "menu" : undefined}
            onClick={handleAccountClick}
            className="hidden size-10 place-items-center rounded-full border border-border text-foreground transition-colors hover:bg-muted lg:grid"
          >
            {authUser?.avatarUrl && !avatarLoadFailed ? (
              <img
                src={authUser.avatarUrl}
                alt=""
                className="size-7 rounded-full object-cover"
                onError={() => setAvatarLoadFailed(true)}
              />
            ) : (
              <Icon name="profile" className="size-5" />
            )}
          </button>
          {!isLoggedIn && accountMenuOpen && (
            <div
              role="menu"
              aria-label="Choose account type"
              className="absolute top-full right-0 z-30 mt-2 w-40 rounded-xl border border-border bg-background p-1.5 shadow-lg"
            >
              <p className="border-b border-border px-3 py-2 text-xs font-medium text-primary">
                Login or Sign up as?
              </p>
              <button
                type="button"
                role="menuitem"
                onClick={() => navigate(paths.login)}
                className="w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-muted"
              >
                Guest
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => navigate(paths.hostLogin)}
                className="w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-muted"
              >
                Host
              </button>
            </div>
          )}
        </div>

        <nav aria-label="Accommodation categories" className="mt-3 flex border-b border-border">
          {categories.map(({ label, icon }) => {
            const selected = selectedCategory === label
            return (
              <button
                key={label}
                type="button"
                aria-pressed={selected}
                onClick={() => setSelectedCategory(label)}
                className={`flex min-w-0 flex-1 flex-col items-center gap-1 border-b-2 px-1 pb-2 text-[10px] transition-colors lg:text-[12px] ${
                  selected
                    ? "border-foreground font-semibold text-foreground"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
              >
                <Icon name={icon} className="size-4 lg:size-6" />
                <span className="truncate">{label}</span>
              </button>
            )
          })}
        </nav>
      </header>

      <main className="mx-auto max-w-6xl px-4 pt-3 sm:px-6 lg:px-8">
        <section
          aria-label="Promotions"
          className="rounded-[22px] bg-primary px-3.5 py-3.5 sm:px-5 sm:py-4"
        >
          <p className="mb-2 text-[9px] font-bold tracking-[0.12em]">PROMO · 1/3</p>
          <h1 className="max-w-sm text-[17px] leading-[1.13] font-bold tracking-tight sm:text-xl">
            Year-end getaway? Compare prices by date.
          </h1>
        </section>

        <StayCarousel
          title="Popular Places to Stay"
          items={data.popularPlacesToStay}
          size="small"
        />
        <StayCarousel title="Nearby Stays" items={data.nearbyStays} size="large" />
        <StayCarousel title="Price Drops" items={data.priceDrops} size="large" />
      </main>

      <button
        type="button"
        className="fixed bottom-[76px] left-1/2 z-20 inline-flex h-9 -translate-x-1/2 items-center gap-2 rounded-full bg-secondary px-4 text-[11px] font-semibold text-secondary-foreground shadow-lg transition-transform hover:scale-[1.03] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        Map
        <Icon name="map" className="size-4" />
      </button>

    </div>
  )
}
