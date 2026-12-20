import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

const fillColors = {
  primary: "bg-primary",
  amber: "bg-amber-600",
  blue: "bg-blue-600",
  success: "bg-success",
  destructive: "bg-destructive",
  muted: "bg-muted-foreground/40",
} as const

// Label color for the current step in horizontal mode.
const textColors: Record<keyof typeof fillColors, string> = {
  primary: "text-primary",
  amber: "text-amber-700",
  blue: "text-blue-700",
  success: "text-success",
  destructive: "text-destructive",
  muted: "text-muted-foreground",
}

export type StepColor = keyof typeof fillColors

export type Step = {
  label: ReactNode
  /** Extra content for the step, e.g. a timestamp. */
  content?: ReactNode
  /** This step's own color. Used in horizontal mode only; vertical uses the stepper's color. */
  color?: StepColor
}

type Props = {
  steps: Step[]
  /** Index of the current step. Steps up to and including it are filled. */
  current: number
  color?: StepColor
  /** horizontal = bars with labels below; vertical = dot list (good for mobile). */
  orientation?: "horizontal" | "vertical"
  className?: string
}

export default function Stepper({
  steps,
  current,
  color = "primary",
  orientation = "horizontal",
  className,
}: Props) {
  const vertical = orientation === "vertical"

  return (
    <ol className={cn("flex w-full", vertical ? "flex-col gap-3" : "gap-2", className)}>
      {steps.map((step, index) => {
        const reached = index <= current
        const isCurrent = index === current
        // Horizontal is color-coded per step; vertical keeps one color.
        const stepColor = vertical ? color : (step.color ?? color)
        const fill = fillColors[stepColor]

        const labelClass = cn(isCurrent ? "font-semibold text-foreground" : "text-muted-foreground")

        if (vertical) {
          return (
            <li
              key={index}
              aria-current={isCurrent ? "step" : undefined}
              className="flex items-center gap-3"
            >
              <span
                aria-hidden
                className={cn(
                  "size-3.5 shrink-0 rounded-full",
                  reached ? fill : "border-2 border-muted-foreground/40",
                )}
              />
              <span className={cn("min-w-0 flex-1 truncate", labelClass)}>{step.label}</span>
              {step.content && (
                <span className="shrink-0 text-sm text-muted-foreground">{step.content}</span>
              )}
            </li>
          )
        }

        return (
          <li
            key={index}
            aria-current={isCurrent ? "step" : undefined}
            className="flex min-w-0 flex-1 flex-col gap-1.5"
          >
            <div className={cn("h-1 w-full rounded-full", reached ? fill : "bg-muted")} />
            <div className={cn("truncate text-xs", labelClass, isCurrent && textColors[stepColor])}>
              {step.label}
            </div>
            {step.content && (
              <div className="text-[0.7rem] text-muted-foreground">{step.content}</div>
            )}
          </li>
        )
      })}
    </ol>
  )
}
