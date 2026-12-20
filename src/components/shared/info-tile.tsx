import type { ReactNode } from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const infoTileVariants = cva("flex flex-col rounded-2xl p-4", {
  variants: {
    variant: {
      default: "border border-border bg-card text-card-foreground",
      secondary: "bg-gray-400/15",
      accent: "bg-accent text-accent-foreground",
    },
  },
  defaultVariants: {
    variant: "default",
  },
})

type Props = VariantProps<typeof infoTileVariants> & {
  label: ReactNode
  value: ReactNode
  description?: ReactNode
  className?: string
}

export default function InfoTile({ label, value, description, variant, className }: Props) {
  return (
    <div className={cn(infoTileVariants({ variant }), className)}>
      <div className="font-semibold text-muted-foreground">{label}</div>
      <div className="font-bold">{value}</div>
      {description && <div>{description}</div>}
    </div>
  )
}

export { infoTileVariants }
