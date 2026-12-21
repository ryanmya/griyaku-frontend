import Notice from "@/components/shared/notice"
import type { Order, PaymentMethod, RoomSummaryData } from "../schemas"
import PaymentDetail from "./payment-detail"
import ReservationCard from "./reservation-card"

type Props = {
  order: Order
  method: PaymentMethod
  room: RoomSummaryData
}

export default function Cancelled(props: Props) {
  return (
    <div className="flex flex-col gap-4">
      <Notice variant={"destructive"}>Pesananmu dibatalkan</Notice>
      <ReservationCard {...props} title="Detail menginap" />
      {props.method === "MANUAL" && <PaymentDetail order={props.order} method={props.method} />}
    </div>
  )
}
