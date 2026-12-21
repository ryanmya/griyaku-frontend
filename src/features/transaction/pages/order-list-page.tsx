import PageLoader from "@/components/shared/page-loader"
import { formatDateRange, formatDateTime } from "@/lib/date"
import FilterByStatus from "../components/filter-by-status"
import OrderStatusBadge from "../components/order-status-badge"
import { useOrderList } from "../hooks/use-order-list"
import { useOrderListQuery } from "../hooks/use-order-list-query"

export default function OrderListPage() {
  const { query, setQuery } = useOrderListQuery()
  const { data, isLoading, isError } = useOrderList(query)
  if (isLoading) return <PageLoader />
  if (isError || !data) return <div className="h-dvh w-full">No data</div>

  return (
    <div className="flex flex-col gap-4 py-4">
      <div className="text-2xl font-bold">Pesanan Saya</div>
      <FilterByStatus value={query.status} onChangeActive={(status) => setQuery({ status })} />
      <div className="flex flex-col gap-4 p-4">
        {data?.data.map((e, i) => (
          <div
            key={i}
            className="grid min-h-40 grid-cols-6 gap-4 rounded-2xl border border-gray-500/15 p-4"
          >
            <div className="col-span-1 rounded-2xl bg-gray-500/90">img</div>
            <div className="col-span-4 flex flex-col">
              <div className="flex items-center gap-2">
                <OrderStatusBadge status={e.status} />
                <div className="text-xs font-semibold">{e.orderNumber}</div> .
                <div className="text-xs font-semibold">{formatDateTime(e.createdAt)}</div>
              </div>
              <div className="text-title">{e.room.name}</div>
              <div className="text-subtitle">
                {e.room.name} . {formatDateRange(e.checkInDate, e.checkOutDate)} . {e.totalGuests}{" "}
                tamu
              </div>
            </div>
            <div className="col-span-1"></div>
          </div>
        ))}
      </div>
    </div>
  )
}
