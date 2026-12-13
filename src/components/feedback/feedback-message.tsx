import { useEffect } from "react"
import { toast } from "sonner"
import {
  FeedbackStatusMessage,
  type FeedbackMessageType,
} from "./feedback-status-message"

export function FeedbackMessage({
  message,
  type,
  className = "",
}: {
  message: string
  type: FeedbackMessageType
  className?: string
}) {
  useEffect(() => {
    if (window.matchMedia("(max-width: 639px)").matches) {
      if (type === "success") {
        toast.success(message, { id: "feedback-message" })
      } else {
        toast.error(message, { id: "feedback-message" })
      }
    }
  }, [message, type])

  return (
    <FeedbackStatusMessage
      message={message}
      type={type}
      className={`hidden sm:flex ${className}`}
    />
  )
}
