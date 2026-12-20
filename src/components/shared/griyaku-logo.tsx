import { cn } from "@/lib/utils"

type Props = {
  size?: "sm" | "md" | "lg"
  className?: string
  orientation?: "horizontal" | "vertical"
}

export default function GriyakuLogo({ size = "md", className, orientation = "horizontal" }: Props) {
  const sizes = {
    sm: "w-16",
    md: "w-20",
    lg: "w-30",
  }
  return (
    <img
      src={orientation === "horizontal" ? "/Griyaku_Horizontal.png" : "/Griyaku_Vertikal.png"}
      alt="Griyaku"
      className={cn(
        "rounded-md bg-white object-contain mix-blend-multiply",
        sizes[size],
        className,
      )}
    />
  )
}
