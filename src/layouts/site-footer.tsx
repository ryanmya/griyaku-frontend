import { Link } from "react-router"
import { paths } from "@/lib/paths"

const supportItems = [
  "Help Center",
  "Get help with a safety issue",
]

export default function SiteFooter() {
  return (
    <footer className="mt-12 border-t border-border bg-card">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-8 sm:grid-cols-2 sm:px-6 lg:grid-cols-[1fr_auto] lg:px-8">
        <div>
          <Link to={paths.home} aria-label="Griyaku home" className="inline-flex">
            <img
              src="/Griyaku_Horizontal.png"
              alt="Griyaku"
              className="h-12 w-24 rounded-md bg-white object-contain mix-blend-multiply sm:h-16 sm:w-32"
            />
          </Link>
          <p className="mt-3 max-w-xs text-sm text-muted-foreground">
            Stay somewhere that feels like home.
          </p>
        </div>

        <nav aria-label="Support" className="sm:justify-self-end">
          <h2 className="mb-3 text-sm font-semibold">Support</h2>
          <ul className="space-y-2 text-sm text-muted-foreground">
            {supportItems.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="border-t border-border px-4 py-4 text-center text-xs text-muted-foreground">
        © 2026 Griyaku
      </div>
    </footer>
  )
}
