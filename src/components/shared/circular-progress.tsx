import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

type Props = {
  /** 0–100 */
  value: number
  /** Diameter in px. */
  size?: number
  /** Ring thickness in px. */
  strokeWidth?: number
  /** Ring color class, e.g. "text-primary" or "text-destructive". */
  indicatorClassName?: string
  className?: string
  /** Shown in the middle of the ring, e.g. the remaining time. */
  children?: ReactNode
}

export default function CircularProgress({
  value,
  size = 96,
  strokeWidth = 8,
  indicatorClassName = "text-primary",
  className,
  children,
}: Props) {
  const clamped = Math.min(Math.max(value, 0), 100)
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference * (1 - clamped / 100)

  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(clamped)}
      className={cn("relative inline-flex shrink-0 items-center justify-center", className)}
      style={{ width: size, height: size }}
    >
      {/* Rotated so progress starts at 12 o'clock */}
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={strokeWidth}
          className="stroke-muted"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className={cn("transition-[stroke-dashoffset] duration-1000 ease-linear", indicatorClassName)}
        />
      </svg>
      {children && (
        <div className="absolute inset-0 flex items-center justify-center text-center">
          {children}
        </div>
      )}
    </div>
  )
}
