import { Button } from "@/components/ui/button"
import type { OrderStatus } from "../schemas"

type TypeFilterItems = {
  status?: OrderStatus | undefined
  title: string
}

export default function FilterByStatus({
  onChangeActive,
  value,
  countItems,
}: {
  onChangeActive?: (status: OrderStatus | undefined) => void
  value?: OrderStatus
  countItems?: Partial<Record<OrderStatus, number>>
}) {
  const filterItems: TypeFilterItems[] = [
    {
      title: "Semua",
    },
    {
      status: "PENDING_PAYMENT",
      title: "Menunggu Pembayaran",
    },
    {
      status: "PENDING_CONFIRMATION",
      title: "Diproses",
    },
    {
      status: "PROCESSED",
      title: "Berhasil",
    },
    {
      status: "COMPLETED",
      title: "Selesai",
    },
    {
      status: "CANCELLED",
      title: "Dibatalkan",
    },
  ]
  return (
    <div className="flex gap-2">
      {filterItems.map((e, i) => (
        <Button
          variant={value === e.status ? "secondary" : "outline"}
          onClick={() => {
            onChangeActive?.(e?.status)
          }}
          className="font-semibold"
          id="button"
          key={i}
        >
          {e.title}{" "}
          {e?.status && !!countItems?.[e.status] && (
            <div className="h-auto w-6 rounded-full bg-primary">{countItems[e.status]}</div>
          )}
        </Button>
      ))}
    </div>
  )
}
