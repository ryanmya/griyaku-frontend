import RoomImage from "@/components/shared/room-image"
import PageLoader from "@/components/shared/page-loader"
import Stepper from "@/components/shared/stepper"
import { formatDateTime } from "@/lib/date"
import { useState, type ReactNode } from "react"
import { useParams } from "react-router"
import z from "zod"
import Cancelled from "../components/cancelled"
import Completed from "../components/completed"
import OrderStatusBadge from "../components/order-status-badge"
import PendingConfirmation from "../components/pending-confirmation"
import PendingPayment from "../components/pending-payment"
import Processed from "../components/processed"
import RoomSummary from "../components/room-summary"
import { useCancelOrder } from "../hooks/use-cancel-order"
import { useCountdown } from "../hooks/use-countdown"
import { useOrder } from "../hooks/use-order"
import { usePaymentProof } from "../hooks/use-payment-proof"
import { useRoomQuote, useRoomSummary } from "../hooks/use-room-summary"
import { getOrderSteps } from "../order-steps"
import type { OrderInput, OrderStatus } from "../schemas"

export default function OrderDetailPage() {
  const { id } = useParams()
  const parseId = z.uuid().safeParse(id)
  const { data: order, isLoading: isOrderLoading, isError: isOrderError } = useOrder(parseId.data)
  const {
    data: room,
    isLoading: isRoomLoading,
    isError: isRoomError,
  } = useRoomSummary(order?.roomId)

  const orderInput: OrderInput | undefined = order
    ? {
        roomId: order?.roomId,
        checkInDate: order?.checkInDate,
        checkOutDate: order?.checkOutDate,
        totalGuests: order?.totalGuests,
      }
    : undefined

  const { data: quote, isLoading: isQuoteLoading, isError: isQuoteError } = useRoomQuote(orderInput)

  const { mutate: cancel, isPending: isCancelling } = useCancelOrder()
  const { mutate: upload, isPending: isUploading } = usePaymentProof()
  const { msLeft, isExpired } = useCountdown(order?.paymentExpiredAt)
  const [method, setMethod] = useState<"MIDTRANS" | "MANUAL">("MANUAL")

  if (!parseId.success) return <div>Invalid Order Id</div>

  if (isOrderLoading || isRoomLoading || isQuoteLoading) return <PageLoader />

  if (isOrderError || isRoomError || isQuoteError || !order || !room || !quote)
    return <div>Error loading order</div>

  const { steps, current, color } = getOrderSteps({ ...order, status: order.status })

  const statusContents = (status: OrderStatus): ReactNode => {
    switch (status) {
      case "PENDING_PAYMENT":
        return (
          <PendingPayment
            order={order}
            room={room}
            method={method}
            isCancelling={isCancelling}
            isExpired={isExpired}
            isUploading={isUploading}
            msLeft={msLeft}
            onCancel={() => cancel(order.id)}
            onMethodChange={setMethod}
            onUpload={(file, cancel) => upload({ id: order.id, file }, { onSuccess: cancel })}
          />
        )
      case "PENDING_CONFIRMATION":
        return <PendingConfirmation method={method} order={order} room={room} />
      case "PROCESSED":
        //where admin approves or payment by midtrans succeeded
        return <Processed method={method} order={order} room={room} />

      case "CANCELLED":
        return <Cancelled method={method} order={order} room={room} />

      case "COMPLETED":
        return <Completed method={method} order={order} room={room} />

      default:
        return <div>No Order</div>
    }
  }

  return (
    <div className="px-6 py-4 lg:px-0">
      {/* mobile */}

      <div className="flex w-full flex-col gap-4 pb-24 lg:hidden">
        <div className="flex gap-4">
          <RoomImage
            url={room.pictures[0]?.pictureUrl}
            alt={room.name}
            className="relative z-20 aspect-square w-20 shrink-0 rounded-2xl"
            imgClassName="brightness-60 grayscale dark:brightness-40"
          />
          <div className="flex flex-col items-start justify-start">
            <OrderStatusBadge status={order.status} />
            <div className="text-xl font-bold">{room.property.name}</div>
            <div className="text-md">{room.name}</div>
          </div>
        </div>
        <div className="rounded-2xl bg-gray-500/15 p-4">
          <Stepper orientation="vertical" steps={steps} current={current} color={color} />
        </div>
        {statusContents(order.status)}
      </div>

      {/* desktop */}
      <div className="hidden lg:grid lg:w-full lg:grid-cols-3 lg:gap-8">
        <div className="col-span-2 flex flex-col items-start justify-start gap-2">
          <OrderStatusBadge status={order.status} />
          <div className="flex flex-col">
            <div className="text-2xl font-bold">Pesanan : {order.orderNumber}</div>
            <div className="text-sm"> dibuat pada tanggal : {formatDateTime(order.createdAt)}</div>
          </div>
        </div>
        <Stepper
          orientation="horizontal"
          steps={steps}
          current={current}
          color={color}
          className="col-span-3 rounded-2xl bg-gray-400/15 p-4"
        />
        <div className="col-span-2 flex flex-col">{statusContents(order.status)}</div>
        <RoomSummary
          checkInDate={order.checkInDate}
          checkOutDate={order.checkOutDate}
          room={room}
          totalGuests={order.totalGuests}
          totalPrice={order.totalPrice}
          nights={quote.nights}
          showPaymentNotice={false}
        />
      </div>
    </div>
  )
}
