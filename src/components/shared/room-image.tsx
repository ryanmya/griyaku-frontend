import { useState } from "react"
import { cn } from "@/lib/utils"
import GriyakuLogo from "./griyaku-logo"

type Props = {
  url?: string | null
  alt?: string
  /** Size/shape, applied to both the image and the fallback. */
  className?: string
  /** Extra classes for the real image only (e.g. filters). */
  imgClassName?: string
}

/** Room/property picture with a centered Griyaku logo when there's no picture or it fails to load. */
export default function RoomImage({ url, alt = "", className, imgClassName }: Props) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null)

  if (url && url !== failedUrl) {
    return (
      <img
        src={url}
        alt={alt}
        onError={() => setFailedUrl(url)}
        className={cn("object-cover", className, imgClassName)}
      />
    )
  }

  return (
    <div
      role="img"
      aria-label={alt || "Griyaku"}
      className={cn("grid place-items-center bg-muted", className)}
    >
      <GriyakuLogo size="sm" orientation="vertical" className="opacity-40" />
    </div>
  )
}
