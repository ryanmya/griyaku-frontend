import type { ReactNode } from "react"
import { cva, type VariantProps } from "class-variance-authority"
import type { IconSvgElement } from "@hugeicons/react"
import { HugeiconsIcon } from "@hugeicons/react"
import { cn } from "@/lib/utils"

const noticeVariants = cva("flex items-start gap-3 rounded-2xl p-4", {
  variants: {
    variant: {
      primary: "bg-primary/15 text-accent-foreground",
      accent: "bg-accent text-accent-foreground",
      success: "bg-success/15 text-success",
      destructive: "bg-destructive/15 text-destructive",
    },
  },
  defaultVariants: { variant: "accent" },
})

type Props = VariantProps<typeof noticeVariants> & {
  title?: ReactNode
  children?: ReactNode
  icon?: IconSvgElement
  className?: string
}

export default function Notice({ variant, title, children, icon, className }: Props) {
  return (
    <div
      role={variant === "destructive" ? "alert" : "status"}
      className={cn(noticeVariants({ variant }), className)}
    >
      {icon && <HugeiconsIcon icon={icon} className="mt-0.5 size-5 shrink-0" />}
      <div className="flex min-w-0 flex-col gap-0.5">
        {title && <div className="font-bold">{title}</div>}
        {children && <div>{children}</div>}
      </div>
    </div>
  )
}
