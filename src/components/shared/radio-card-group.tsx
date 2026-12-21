import { useId, type ReactNode } from "react"
import { cn } from "@/lib/utils"

type Size = "sm" | "default" | "lg"

// Padding, radio dot and text sizes per card size.
const sizes: Record<
  Size,
  { card: string; radio: string; dot: string; label: string; description: string }
> = {
  sm: {
    card: "gap-3 rounded-xl px-3 py-2.5",
    radio: "size-5",
    dot: "size-2.5",
    label: "text-base",
    description: "text-xs",
  },
  default: {
    card: "gap-4 rounded-2xl px-5 py-4",
    radio: "size-6",
    dot: "size-3",
    label: "text-lg",
    description: "text-sm",
  },
  lg: {
    card: "gap-5 rounded-2xl px-6 py-5",
    radio: "size-7",
    dot: "size-3.5",
    label: "text-xl",
    description: "text-base",
  },
}

export type RadioCardOption<T extends string> = {
  value: T
  label: ReactNode
  description?: ReactNode
  disabled?: boolean
}

type Props<T extends string> = {
  options: RadioCardOption<T>[]
  value: T | undefined
  onValueChange: (value: T) => void
  /** Form field name; defaults to a unique id. */
  name?: string
  /** Stack cards (vertical) or lay them side by side (horizontal). */
  orientation?: "vertical" | "horizontal"
  size?: Size
  className?: string
}

export type RadioCardSize = Size

export default function RadioCardGroup<T extends string>({
  options,
  value,
  onValueChange,
  name,
  orientation = "vertical",
  size = "default",
  className,
}: Props<T>) {
  const fallbackName = useId()
  const sz = sizes[size]

  return (
    <div
      role="radiogroup"
      aria-orientation={orientation}
      className={cn(
        "gap-3",
        orientation === "horizontal" ? "grid auto-cols-fr grid-flow-col" : "flex flex-col",
        className,
      )}
    >
      {options.map((option) => (
        <label
          key={option.value}
          className={cn(
            "group flex cursor-pointer items-center border-2 border-border bg-card transition-colors",
            sz.card,
            "hover:border-primary/50",
            "has-checked:border-primary has-focus-visible:ring-2 has-focus-visible:ring-ring/30",
            "has-disabled:cursor-not-allowed has-disabled:opacity-50",
          )}
        >
          {/* Native radio keeps keyboard + screen reader support; visually replaced below */}
          <input
            type="radio"
            name={name ?? fallbackName}
            value={option.value}
            checked={value === option.value}
            disabled={option.disabled}
            onChange={() => onValueChange(option.value)}
            className="sr-only"
          />
          <span
            aria-hidden
            className={cn(
              "flex shrink-0 items-center justify-center rounded-full border-2 border-muted-foreground/40 transition-colors group-has-checked:border-primary",
              sz.radio,
            )}
          >
            <span
              className={cn(
                "scale-0 rounded-full bg-primary transition-transform group-has-checked:scale-100",
                sz.dot,
              )}
            />
          </span>
          <span className="flex min-w-0 flex-col">
            <span className={cn("font-bold", sz.label)}>{option.label}</span>
            {option.description && (
              <span className={cn("text-muted-foreground", sz.description)}>
                {option.description}
              </span>
            )}
          </span>
        </label>
      ))}
    </div>
  )
}
