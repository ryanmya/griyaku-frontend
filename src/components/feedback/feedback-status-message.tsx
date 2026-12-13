import { HugeiconsIcon } from "@hugeicons/react"
import { CheckmarkCircle02Icon, MultiplicationSignCircleIcon } from "@hugeicons/core-free-icons"

export type FeedbackMessageType = "success" | "error"

export function FeedbackStatusMessage({
  message,
  type,
  className = "",
}: {
  message: string
  type: FeedbackMessageType
  className?: string
}) {
  const isError = type === "error"

  return (
    <div
      role={isError ? "alert" : "status"}
      className={`flex items-center gap-3 rounded-2xl border px-4 py-3 text-sm leading-5 ${
        isError
          ? "border-destructive/20 bg-destructive/5 text-destructive"
          : "border-success/20 bg-success/5 text-success"
      } ${className}`}
    >
      <span className="grid size-6 shrink-0 place-items-center rounded-full bg-current/10">
        <HugeiconsIcon
          icon={isError ? MultiplicationSignCircleIcon : CheckmarkCircle02Icon}
          strokeWidth={2}
          className="size-4"
        />
      </span>
      <p>{message}</p>
    </div>
  )
}
