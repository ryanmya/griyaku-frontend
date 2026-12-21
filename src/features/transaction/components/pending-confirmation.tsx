import Notice from "@/components/shared/notice"
import type { Order, PaymentMethod, RoomSummaryData } from "../schemas"
import PaymentDetail from "./payment-detail"
import ReservationCard from "./reservation-card"
import PropertyRules from "./property-rules"
import { Separator } from "@/components/ui/separator"

type Props = {
  order: Order
  room: RoomSummaryData
  method: PaymentMethod
}

export default function PendingConfirmation(props: Props) {
  return (
    <div className="flex flex-col gap-6">
      <Notice variant={"accent"} title="Tenant sedang melakukan check terhadap pembayaranmu">
        Kamu akan menerima notifikasi melalui email terdaftar. Jika ditolak, anda dapat melakukan
        pemesanan ulang.
      </Notice>
      <ReservationCard {...props} title="Detail menginap" tiles={["checkIn", "checkOut", "room"]} />
      <Separator />
      {props.method === "MANUAL" && <PaymentDetail order={props.order} method={props.method} />}
      <Separator />
      <PropertyRules />
    </div>
  )
}
