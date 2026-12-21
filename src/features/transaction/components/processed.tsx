import Notice from "@/components/shared/notice"
import { Separator } from "@/components/ui/separator"
import { formatDate } from "@/lib/date"
import { env } from "@/lib/env"
import type { Order, PaymentMethod, RoomSummaryData } from "../schemas"
import PaymentDetail from "./payment-detail"
import PropertyRules from "./property-rules"
import ReservationCard from "./reservation-card"

type Props = {
  order: Order
  room: RoomSummaryData
  method: PaymentMethod
}

export default function Processed(props: Props) {
  return (
    <div className="flex flex-col gap-6">
      <Notice variant="success" title="Pembayaran diterima, siap menginap.">
        Check-in pada tanggal {formatDate(props.order.checkInDate)} mulai jam{" "}
        {env.VITE_CHECK_IN_TIME}. Detail & aturan properti sudah dikirim ke email.
      </Notice>
      <ReservationCard {...props} title="Detail menginap" tiles={["checkIn", "checkOut", "room"]} />
      <Separator />
      {props.method === "MANUAL" && <PaymentDetail order={props.order} method={props.method} />}
      <Separator />
      <PropertyRules />
    </div>
  )
}
