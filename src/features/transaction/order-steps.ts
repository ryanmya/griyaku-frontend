import type { Step, StepColor } from "@/components/shared/stepper"
import { formatDateTime } from "@/lib/date"
import type { Order, OrderStatus } from "./schemas"

type StepDef = {
  status: OrderStatus
  label: string
  /** Matches OrderStatusBadge colors. */
  color: StepColor
  /** Which order date to show next to this step, if any. */
  date?: (order: Order) => Date | null
}

// The array order IS the flow: the stepper fills every step up to the current one.
const manualTransferSteps = [
  {
    status: "PENDING_PAYMENT",
    label: "Menunggu Pembayaran",
    color: "amber",
    date: (o) => o.createdAt,
  },
  {
    status: "PENDING_CONFIRMATION",
    label: "Menunggu Konfirmasi",
    color: "blue",
    date: (o) => o.paymentProofUploadedAt,
  },
  { status: "PROCESSED", label: "Dikonfirmasi", color: "success" },
  { status: "COMPLETED", label: "Selesai", color: "success" },
] satisfies StepDef[]

type OrderSteps = {
  steps: Step[]
  current: number
  color: "primary" | "destructive"
}

export function getOrderSteps(order: Order): OrderSteps {
  // TODO: pick a Midtrans step list here once the order has a payment method.
  const defs: StepDef[] = manualTransferSteps

  const steps: Step[] = defs.map((def) => {
    const date = def.date?.(order)
    return {
      label: def.label,
      color: def.color,
      content: date ? formatDateTime(date) : undefined,
    }
  })

  // CANCELLED isn't in the flow: keep the steps that were reached,
  // then end with a "Dibatalkan" step as the current one.
  if (order.status === "CANCELLED") {
    const stoppedAt = order.paymentProofUploadedAt ? 1 : 0
    return {
      steps: [
        ...steps.slice(0, stoppedAt + 1),
        {
          label: "Dibatalkan",
          color: "destructive",
          content: formatDateTime(order.updatedAt),
        },
      ],
      current: stoppedAt + 1,
      color: "destructive",
    }
  }

  const current = defs.findIndex((def) => def.status === order.status)
  return { steps, current: Math.max(current, 0), color: "primary" }
}
