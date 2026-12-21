import RoomImage from "@/components/shared/room-image"
import Notice from "@/components/shared/notice"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { toCurrency, toRupiah } from "@/lib/currency"
import { countNights } from "@/lib/date"
import PriceBreakdown from "./price-breakdown"
import { cn } from "@/lib/utils"
import type { Nights, RoomSummaryData } from "../schemas"

type Props = {
  room: RoomSummaryData
  checkInDate: Date
  checkOutDate: Date
  totalGuests: number
  className?: string
  totalPrice: number
  nights?: Nights
  showPaymentNotice?: boolean
  pictureUrl?: string
}

export default function RoomSummary({
  room,
  checkInDate,
  checkOutDate,
  totalGuests,
  className,
  totalPrice,
  nights,
  showPaymentNotice = true,
  pictureUrl,
}: Props) {
  // Text is 80% scale: the root sets 0.8rem and inner sizes use em so they scale with it.
  const getDeltaDate = countNights(checkInDate, checkOutDate)
  return (
    <Card
      className={cn(
        "relative mx-auto h-fit w-full gap-0 self-start pt-0 pb-0 text-[0.8rem]",
        className,
      )}
    >
      <div className="absolute inset-0 z-30 aspect-video bg-primary/35" />
      <RoomImage
        url={pictureUrl}
        alt={room.name}
        className="relative z-20 aspect-video w-full"
        imgClassName="brightness-60 grayscale dark:brightness-40"
      />
      <CardHeader className="py-3">
        <CardTitle className="text-[1.5em] font-bold">{room.property.name}</CardTitle>
        <CardContent className="p-0">
          <span>
            {room.name} . {totalGuests} tamu . {room.property.city}
          </span>
        </CardContent>
      </CardHeader>
      {nights && (
        <>
          <Separator />
          <CardHeader className="max-h-48 overflow-y-auto p-4">
            <PriceBreakdown nights={nights} />
          </CardHeader>
        </>
      )}
      <Separator />
      <CardFooter className="flex flex-col items-start py-4">
        <div className="mb-4 flex w-full flex-col items-start">
          <span className="flex w-full flex-row items-center justify-between">
            <span>
              {toRupiah(room.basePrice)} x {getDeltaDate} malam
            </span>
            <span className="font-semibold">{toCurrency(room.basePrice * getDeltaDate)}</span>
          </span>
          <span className="flex w-full flex-row items-center justify-between">
            <span className="text-[1.25em] font-bold">Estimasi Total</span>
            <span className="text-[1.25em] font-bold text-primary">{toCurrency(totalPrice)}</span>
          </span>
        </div>
        {showPaymentNotice && (
          <Notice variant="accent">
            Metode pembayaran dipilih setelah pesanan dibuat: Midtrans (bayar ≤ 2 jam) atau transfer
            manual (upload bukti ≤ 1 jam).
          </Notice>
        )}
      </CardFooter>
    </Card>
  )
}
