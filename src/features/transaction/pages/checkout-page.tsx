import RoomImage from "@/components/shared/room-image"
import PageLoader from "@/components/shared/page-loader"
import Notice from "@/components/shared/notice"
import InfoTile from "@/components/shared/info-tile"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Separator } from "@/components/ui/separator"
import { useAuthStore } from "@/lib/auth"
import { Alert02Icon } from "@hugeicons/core-free-icons"
import { toCurrency } from "@/lib/currency"
import { countNights, formatDateRange } from "@/lib/date"
import PriceBreakdown from "../components/price-breakdown"
import ReservationCard from "../components/reservation-card"
import { useState } from "react"
import { NavLink, useSearchParams } from "react-router"
import RoomSummary from "../components/room-summary"
import { useRoomQuote, useRoomSummary } from "../hooks/use-room-summary"
import { createOrderInputSchema } from "../schemas"
import { useCreateOrder } from "../hooks/use-create-order"

export default function CheckoutPage() {
  const [agreed, setAgreed] = useState<boolean>(false)
  const user = useAuthStore((s) => s.user)
  const [searchParams] = useSearchParams()
  const params = createOrderInputSchema.safeParse(Object.fromEntries(searchParams))
  const { mutate: submitOrder, isPending: isOrdering } = useCreateOrder()
  const handleOrder = () => {
    if (params.success) submitOrder(params.data)
  }
  const {
    data: room,
    isLoading: isRoomLoading,
    isError: isRoomError,
  } = useRoomSummary(params.data?.roomId ?? "")

  const {
    data: quote,
    isLoading: isQuoteLoading,
    isError: isQuoteError,
  } = useRoomQuote(params.data)

  if (!params.success) return <div>Error Parsing Params</div>
  if (isRoomLoading || isQuoteLoading) return <PageLoader />

  if (isRoomError || isQuoteError || !room || !quote) return <div>Failed To fetch information</div>
  const { checkInDate, checkOutDate, totalGuests } = params.data
  return (
    <div className="relative flex w-full flex-col justify-center px-6 py-4 lg:px-0">
      {/* mobile */}
      <div className="flex h-full flex-col gap-4 pb-48 lg:hidden">
        <div className="flex items-center justify-start gap-4">
          <RoomImage
            url={room.pictures[0]?.pictureUrl}
            alt={room.name}
            className="relative z-20 aspect-square w-40 shrink-0 rounded-2xl"
            imgClassName="brightness-60 grayscale dark:brightness-40"
          />
          <div className="flex flex-col items-start justify-start">
            <div className="text-xl font-bold">{room.property.name}</div>
            <div className="text-md">
              {room.name} . {room.property.city} . {room.property.address}
            </div>
          </div>
        </div>
        <div className="flex flex-col rounded-2xl border border-gray-500/35">
          <div className="flex flex-col items-start justify-center p-5">
            <div>Tanggal</div>
            <div className="flex gap-2 font-bold">
              {formatDateRange(checkInDate, checkOutDate)} .
              <div className="text-accent-foreground">
                {countNights(checkInDate, checkOutDate)} malam
              </div>
            </div>
          </div>
          <Separator />
          <div className="flex flex-col items-start justify-center p-5">
            <div>Tamu</div>
            <div className="flex gap-2 font-bold">
              <div>{totalGuests} tamu</div> .
              <div className="text-accent-foreground">maks : {room.capacity} tamu</div>
            </div>
          </div>
        </div>
        <NavLink to={"/home"} className="font-bold underline">
          Ubah kamar atau tanggal
        </NavLink>
        <div className="h-[20dvh] overflow-auto">
          <PriceBreakdown nights={quote.nights} />
        </div>
        <Notice variant="accent">
          Metode pembayaran dipilih setelah pesanan dibuat: Midtrans (bayar ≤ 2 jam) atau transfer
          manual (upload bukti ≤ 1 jam).
        </Notice>

        <div className="flex items-center gap-4">
          <Checkbox checked={agreed} onCheckedChange={() => setAgreed((p) => !p)} />
          <span>Saya sudah membaca aturan properti dan kebijakan pembatalan.</span>
        </div>

        <div className="fixed inset-x-0 bottom-0 z-40 flex w-full flex-col gap-3 border-t bg-background p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] lg:hidden">
          <CancellationWarning />
          <div className="flex flex-row items-center justify-between">
            <div className="flex flex-col">
              <div>Total {countNights(checkInDate, checkOutDate)} malam</div>
              <div className="text-2xl font-bold text-primary">{toCurrency(quote.totalPrice)}</div>
            </div>
            <Button variant="default" disabled={!agreed || isOrdering} onClick={handleOrder}>
              {isOrdering ? "Memproses..." : "Buat Pesanan"}
            </Button>
          </div>
        </div>
      </div>

      {/* desktop */}
      <div className="hidden gap-10 lg:grid lg:grid-cols-3">
        <div className="col-span-2 flex flex-col gap-4">
          <div className="text-left text-2xl font-bold">Periksa Pesananmu</div>
          <div className="flex flex-col gap-4">
            <div className="flex justify-between">
              <div className="text-xl font-semibold">Perjalananmu</div>

              <NavLink to={"/home"} className="font-bold underline">
                Ubah kamar atau tanggal
              </NavLink>
            </div>

            <ReservationCard
              tiles={["date", "room", "guests"]}
              order={{ checkInDate, checkOutDate, totalGuests, totalPrice: quote.totalPrice }}
              room={room}
            />
          </div>
          <Separator />
          <div className="flex flex-col gap-4">
            <div className="text-xl font-semibold">Detail Pemesan</div>
            <div className="grid grid-cols-2 gap-4">
              <InfoTile variant="secondary" label="Nama" value={user?.name ?? "-"} />
              <InfoTile variant="secondary" label="Email" value={user?.email ?? "-"} />
            </div>
          </div>
          <Separator />
          <div className="flex flex-col gap-4">
            <div className="text-xl font-semibold">Aturan Check-in & Check-out</div>
            <div className="grid grid-cols-2 gap-4">
              <InfoTile variant="secondary" label="Check-in" value="Mulai 14.00" />
              <InfoTile variant="secondary" label="Check-out" value="Sebelum 12.00" />
            </div>
          </div>
          <Separator />
          <div className="flex flex-col gap-2">
            <div className="text-xl font-semibold">Kebijakan Pembatalan</div>
            <ul className="list-disc space-y-1 pl-5 text-muted-foreground">
              <li>Pesanan dapat dibatalkan selama bukti pembayaran belum diunggah.</li>
              <li>
                Pesanan otomatis dibatalkan jika pembayaran tidak dilakukan sebelum batas waktu.
              </li>
              <li>Setelah bukti pembayaran diunggah, pesanan tidak dapat dibatalkan oleh tamu.</li>
            </ul>
          </div>
          <Separator />
          <div className="flex items-center gap-4">
            <Checkbox
              id="agreement-desktop"
              checked={agreed}
              onCheckedChange={() => setAgreed((p) => !p)}
            />
            <label htmlFor="agreement-desktop" className="cursor-pointer">
              Saya sudah membaca aturan properti dan kebijakan pembatalan.
            </label>
          </div>
          <CancellationWarning />
          <Button
            size="lg"
            className="h-12 w-full text-base"
            disabled={!agreed || isOrdering}
            onClick={handleOrder}
          >
            {isOrdering ? "Memproses..." : "Buat Pesanan"}
          </Button>
        </div>

        <RoomSummary
          className="col-span-1 w-full!"
          pictureUrl={room.pictures[0]?.pictureUrl}
          room={room}
          checkInDate={checkInDate}
          checkOutDate={checkOutDate}
          totalGuests={totalGuests}
          totalPrice={quote.totalPrice}
          nights={quote.nights}
        />
      </div>
    </div>
  )
}

function CancellationWarning() {
  return (
    <Notice variant="destructive" icon={Alert02Icon} className="p-3 text-sm">
      Pesanan hanya bisa dibatalkan sebelum bukti pembayaran diunggah, dan otomatis dibatalkan jika
      tidak dibayar tepat waktu.
    </Notice>
  )
}
