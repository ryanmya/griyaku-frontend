import Notice from "@/components/shared/notice"
import { formatDateTime, formatDuration } from "@/lib/date"
import type { Order, PaymentMethod, RoomSummaryData } from "../schemas"
import PaymentMethodPicker from "./payment-method-picker"
import PaymentActions from "./payment-actions"
import PropertyRules from "./property-rules"
import ReservationCard from "./reservation-card"
import CircularProgress from "@/components/shared/circular-progress"
import { env } from "@/lib/env"

type Props = {
  order: Order
  room: RoomSummaryData
  method: PaymentMethod
  onMethodChange: (method: PaymentMethod) => void
  isExpired: boolean
  msLeft: number
  onCancel: () => void
  onUpload: (file: File, cancel: () => void) => void
  isCancelling: boolean
  isUploading: boolean
}

export default function PendingPayment({
  order,
  room,
  method,
  onMethodChange,
  isExpired,
  msLeft,
  onCancel,
  onUpload,
  isCancelling,
  isUploading,
}: Props) {
  return (
    <div className="flex flex-col gap-4">
      {isExpired ? (
        <Notice variant="destructive" title="Waktu pembayaran sudah kadaluarsa" />
      ) : (
        <Notice
          variant="primary"
          title={
            <>
              <div className="lg:hidden">Sisa waktu pembayaran {formatDuration(msLeft)}</div>
              <div className="hidden font-bold lg:block">Selesaikan pembayaran</div>
            </>
          }
        >
          <div className="lg:hidden">
            Lakukan pembayaran sebelum waktu {formatDateTime(order.paymentExpiredAt)}
          </div>
          <div className="hidden flex-col lg:flex">
            <div className="flex gap-4 text-sm">
              <div className="flex flex-col gap-4">
                <div>
                  Transfer ke rekening bersama kemudian upload bukti sebelum{" "}
                  {formatDateTime(order.paymentExpiredAt)}. Pembayaran melewati batas dibatalkan
                  secara otomatis
                </div>
                <PaymentMethodPicker
                  value={method}
                  onValueChange={onMethodChange}
                  orientation="horizontal"
                  size="sm"
                />
                <PaymentActions
                  position="block"
                  method={method}
                  onCancel={onCancel}
                  onUpload={onUpload}
                  isCancelling={isCancelling}
                  isUploading={isUploading}
                  buttonSize="sm"
                  buttonClassName="p-4"
                />
              </div>
              <CircularProgress
                value={(msLeft / env.VITE_PAYMENT_DEADLINE_MS) * 100}
                className="font-bold"
                children={formatDuration(msLeft)}
              />
            </div>
          </div>
        </Notice>
      )}
      <div className="flex flex-col gap-4 lg:hidden">
        <PaymentMethodPicker value={method} onValueChange={onMethodChange} />
      </div>
      <ReservationCard
        title="Detail menginap"
        method={method}
        order={order}
        room={room}
        className="text-sm"
        tiles={["checkIn", "checkOut", "room"]}
      />
      <PropertyRules />
      <PaymentActions
        className="lg:hidden"
        method={method}
        onCancel={onCancel}
        onUpload={onUpload}
        isCancelling={isCancelling}
        isUploading={isUploading}
      />
    </div>
  )
}
