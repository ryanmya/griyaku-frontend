import { useEffect } from "react"
import { toast } from "sonner"
import { AuthStatusMessage, type AuthMessageType } from "./auth-status-message"

export function AuthFeedbackMessage({
  message,
  type,
  className = "",
}: {
  message: string
  type: AuthMessageType
  className?: string
}) {
  useEffect(() => {
    if (window.matchMedia("(max-width: 639px)").matches) {
      if (type === "success") {
        toast.success(message, { id: "auth-feedback" })
      } else {
        toast.error(message, { id: "auth-feedback" })
      }
    }
  }, [message, type])

  return (
    <AuthStatusMessage
      message={message}
      type={type}
      className={`hidden sm:flex ${className}`}
    />
  )
}
