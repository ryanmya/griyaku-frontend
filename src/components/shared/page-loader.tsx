import { cn } from "@/lib/utils"
import GriyaLoader from "./griya-loader"

type Props = {
  label?: string
  className?: string
}

/** Full-screen loading state for pages. Use for page-level loading only, not inside components. */
export default function PageLoader({ label, className }: Props) {
  return (
    <div className={cn("flex h-dvh w-full items-center justify-center", className)}>
      <GriyaLoader className="size-32" label={label} />
    </div>
  )
}
