import { UserIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { useState } from "react"
import { useNavigate } from "react-router"
import { useAuthStore } from "@/lib/auth"
import { paths } from "@/lib/paths"
import { cn } from "@/lib/utils"

/** Avatar button: opens the profile when logged in, login otherwise. Same look as the home page. */
export default function UserMenu({ className }: { className?: string }) {
  const user = useAuthStore((state) => state.user)
  const navigate = useNavigate()
  // Track which URL failed so a new avatar gets a fresh try without an effect.
  const [failedUrl, setFailedUrl] = useState<string | null>(null)
  const avatarUrl = user?.avatarUrl && user.avatarUrl !== failedUrl ? user.avatarUrl : null

  return (
    <button
      type="button"
      aria-label={user ? "Profil" : "Log in"}
      onClick={() => navigate(user ? paths.profile : paths.login)}
      className={cn(
        "grid size-10 shrink-0 place-items-center rounded-full border border-border text-foreground transition-colors hover:bg-muted",
        className,
      )}
    >
      {avatarUrl ? (
        <img
          src={avatarUrl}
          alt=""
          className="size-7 rounded-full object-cover"
          onError={() => setFailedUrl(avatarUrl)}
        />
      ) : (
        <HugeiconsIcon icon={UserIcon} className="size-5" />
      )}
    </button>
  )
}
