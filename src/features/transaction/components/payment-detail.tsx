import { Image01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { useState, type ReactNode } from "react"
import { formatDateTime } from "@/lib/date"
import { cn } from "@/lib/utils"
import type { Order, OrderStatus, PaymentMethod } from "../schemas"

type Props = {
  order: Pick<Order, "status" | "paymentProofUrl" | "paymentProofUploadedAt">
  method: PaymentMethod
  className?: string
}

const methodLabels: Record<PaymentMethod, string> = {
  MIDTRANS: "Midtrans",
  MANUAL: "Transfer bank manual",
}

// Tenant's decision, derived from the order status.
const tenantStatus: Partial<Record<OrderStatus, { label: string; className?: string }>> = {
  PENDING_CONFIRMATION: { label: "Menunggu" },
  PROCESSED: { label: "Diterima", className: "text-success" },
  COMPLETED: { label: "Diterima", className: "text-success" },
  CANCELLED: { label: "Ditolak", className: "text-destructive" },
}

export default function PaymentDetail({ order, method, className }: Props) {
  const status = tenantStatus[order.status]

  return (
    <section className={cn("flex flex-col gap-3", className)}>
      <div className="text-xl font-bold">Pembayaran</div>
      <div className="flex items-start gap-4">
        <dl className="grid flex-1 grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm">
          <Row label="Metode">{methodLabels[method]}</Row>
          {order.paymentProofUploadedAt && (
            <Row label="Bukti bayar">Diupload {formatDateTime(order.paymentProofUploadedAt)}</Row>
          )}
          {status && (
            <Row label="Diterima tenant" className={status.className}>
              {status.label}
            </Row>
          )}
        </dl>
        {method === "MANUAL" && <ProofThumbnail url={order.paymentProofUrl} />}
      </div>
    </section>
  )
}

function Row({
  label,
  className,
  children,
}: {
  label: string
  className?: string
  children: ReactNode
}) {
  return (
    <>
      <dt className="text-muted-foreground">{label}</dt>
      <dd className={cn("text-right font-semibold", className)}>{children}</dd>
    </>
  )
}

/** Image slot: shows the proof (click to open full size), or a placeholder. */
function ProofThumbnail({ url }: { url: string | null }) {
  const [failed, setFailed] = useState(false)
  const fileName = url ? decodeURIComponent(url.split("/").pop()?.split("?")[0] ?? "") : ""
  const showImage = url && !failed

  const content = (
    <div className="relative flex size-28 shrink-0 flex-col items-center justify-center gap-2 overflow-hidden rounded-xl bg-muted text-muted-foreground">
      {showImage ? (
        <img
          src={url}
          alt="Bukti pembayaran"
          onError={() => setFailed(true)}
          className="absolute inset-0 size-full object-cover"
        />
      ) : (
        <>
          <HugeiconsIcon icon={Image01Icon} className="size-5" />
          <span className="max-w-full truncate px-2 text-xs">{fileName || "Belum ada bukti"}</span>
        </>
      )}
    </div>
  )

  return url ? (
    <a href={url} target="_blank" rel="noreferrer" title="Lihat bukti pembayaran">
      {content}
    </a>
  ) : (
    content
  )
}
