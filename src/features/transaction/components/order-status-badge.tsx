import { cn } from "@/lib/utils"
import type { OrderStatus } from "../schemas"

// Record<OrderStatus, …> makes TypeScript error if a status is added to the enum but not here.
const statusConfig: Record<OrderStatus, { label: string; className: string; dot: string }> = {
  PENDING_PAYMENT: {
    label: "Menunggu Pembayaran",
    className: "bg-amber-100 text-amber-800",
    dot: "bg-amber-700",
  },
  PENDING_CONFIRMATION: {
    label: "Menunggu Konfirmasi",
    className: "bg-blue-100 text-blue-800",
    dot: "bg-blue-700",
  },
  PROCESSED: {
    label: "Diproses",
    className: "bg-green-100 text-green-800",
    dot: "bg-green-700",
  },
  COMPLETED: {
    label: "Dikonfirmasi",
    className: "bg-green-700 text-white",
    dot: "bg-white",
  },
  CANCELLED: {
    label: "Dibatalkan",
    className: "bg-red-100 text-red-700",
    dot: "bg-red-700",
  },
}

type Props = {
  status: OrderStatus
  className?: string
}

export default function OrderStatusBadge({ status, className }: Props) {
  const config = statusConfig[status]

  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-semibold whitespace-nowrap",
        config.className,
        className,
      )}
    >
      <span aria-hidden className={cn("size-2 rounded-full", config.dot)} />
      {config.label}
    </span>
  )
}
