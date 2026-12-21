import InfoTile from "@/components/shared/info-tile"
import { toCurrency, toRupiah } from "@/lib/currency"
import { countNights, formatDate, formatDateRange } from "@/lib/date"
import { env } from "@/lib/env"
import { cn } from "@/lib/utils"
import type { ReactNode } from "react"
import type { Order, PaymentMethod, RoomSummaryData } from "../schemas"

// Everything is optional: each tile/row renders only when its data exists.
type ReservationInfo = Partial<
  Pick<Order, "checkInDate" | "checkOutDate" | "totalGuests"> & { totalPrice: number }
>

export type TileKey =
  "date" | "time" | "checkIn" | "checkOut" | "room" | "guests" | "method" | "total"

type Props = {
  order?: ReservationInfo
  room?: Partial<RoomSummaryData>
  method?: PaymentMethod
  /** Desktop tiles to show, in this order. Defaults to all. */
  tiles?: TileKey[]
  /** Heading above the card, e.g. "Detail menginap". */
  title?: ReactNode
  className?: string
}

// TODO: take these from the property once the backend stores its rules.
const CHECK_IN_TIME = env.VITE_CHECK_IN_TIME
const CHECK_OUT_TIME = env.VITE_CHECK_OUT_TIME

const methodLabels: Record<PaymentMethod, string> = {
  MIDTRANS: "Midtrans",
  MANUAL: "Transfer manual",
}

const ALL_TILES: TileKey[] = ["date", "time", "room", "guests", "method", "total"]

export default function ReservationCard({
  order = {},
  room = {},
  method,
  tiles = ALL_TILES,
  title,
  className,
}: Props) {
  const { checkInDate, checkOutDate, totalGuests, totalPrice } = order
  const nights = checkInDate && checkOutDate ? countNights(checkInDate, checkOutDate) : undefined
  const nightsText = nights !== undefined ? `${nights} malam` : undefined
  const capacityText = room.capacity !== undefined ? `maks. ${room.capacity} tamu` : undefined
  const guestsText = totalGuests !== undefined ? `${totalGuests} tamu` : undefined

  const tileMap: Record<TileKey, ReactNode> = {
    date: checkInDate && checkOutDate && (
      <InfoTile
        variant="secondary"
        label="Tanggal"
        value={formatDateRange(checkInDate, checkOutDate)}
        description={nightsText}
      />
    ),
    time: (
      <InfoTile
        variant="secondary"
        label="Waktu"
        value={`Check-in ${CHECK_IN_TIME}`}
        description={`Check-out ${CHECK_OUT_TIME}`}
      />
    ),
    checkIn: checkInDate && (
      <InfoTile
        variant="secondary"
        label="Check-in"
        value={formatDate(checkInDate)}
        description={`Mulai ${CHECK_IN_TIME}`}
      />
    ),
    checkOut: checkOutDate && (
      <InfoTile
        variant="secondary"
        label="Check-out"
        value={formatDate(checkOutDate)}
        description={`Sebelum ${CHECK_OUT_TIME}`}
      />
    ),
    room: room.name && (
      <InfoTile
        variant="secondary"
        label="Kamar"
        value={room.name}
        description={
          room.basePrice !== undefined ? `${toRupiah(room.basePrice)} / malam` : undefined
        }
      />
    ),
    guests: guestsText && (
      <InfoTile variant="secondary" label="Tamu" value={guestsText} description={capacityText} />
    ),
    method: method && <InfoTile variant="secondary" label="Metode" value={methodLabels[method]} />,
    total: totalPrice !== undefined && (
      <InfoTile
        variant="secondary"
        label="Total"
        value={<span className="text-primary">{toCurrency(totalPrice)}</span>}
        description={nightsText}
      />
    ),
  }

  const roomGuests = [room.name, guestsText].filter(Boolean).join(" · ")

  return (
    <div className={cn("flex flex-col gap-3", className)}>
      {title && <div className="text-xl font-bold">{title}</div>}
      {/* desktop: tiles */}
      <div className="hidden grid-cols-3 gap-4 lg:grid">
        {tiles.map((key) => tileMap[key] && <div key={key}>{tileMap[key]}</div>)}
      </div>

      {/* mobile: card. divide-y draws borders only between rows that render */}
      <div className="flex flex-col divide-y divide-gray-500/15 rounded-2xl border border-gray-500/15 lg:hidden">
        {(checkInDate || checkOutDate) && (
          <div className="flex divide-x divide-gray-500/15">
            {checkInDate && (
              <DateCell label="CHECK-IN" date={checkInDate} note={`Mulai ${CHECK_IN_TIME}`} />
            )}
            {checkOutDate && (
              <DateCell label="CHECK-OUT" date={checkOutDate} note={`Sebelum ${CHECK_OUT_TIME}`} />
            )}
          </div>
        )}
        {roomGuests && (
          <Row label="Kamar · Tamu" description={capacityText}>
            {roomGuests}
          </Row>
        )}
        {room.basePrice !== undefined && (
          <Row label="Harga / malam">{toRupiah(room.basePrice)}</Row>
        )}
        {method && <Row label="Metode">{methodLabels[method]}</Row>}
        {totalPrice !== undefined && (
          <Row label={nightsText ? `Total · ${nightsText}` : "Total"} valueClassName="text-primary">
            {toCurrency(totalPrice)}
          </Row>
        )}
      </div>
    </div>
  )
}

function DateCell({ label, date, note }: { label: string; date: Date; note: string }) {
  return (
    <div className="flex flex-1 flex-col items-start justify-center p-4">
      <div className="font-semibold">{label}</div>
      <div className="font-bold">{formatDate(date)}</div>
      <div>{note}</div>
    </div>
  )
}

function Row({
  label,
  description,
  valueClassName,
  children,
}: {
  label: ReactNode
  description?: ReactNode
  valueClassName?: string
  children: ReactNode
}) {
  return (
    <div className="flex items-start justify-between gap-4 p-4">
      <div className="text-gray-500">{label}</div>
      <div className="flex flex-col items-end">
        <div className={cn("font-bold", valueClassName)}>{children}</div>
        {description && <div className="text-sm text-muted-foreground">{description}</div>}
      </div>
    </div>
  )
}
