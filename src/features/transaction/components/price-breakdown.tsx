import { Badge } from "@/components/ui/badge"
import { toRupiah } from "@/lib/currency"
import { formatDate } from "@/lib/date"
import { cn } from "@/lib/utils"
import type { Nights } from "../schemas"

type Peak = NonNullable<Nights[number]["peak"]>

function formatPeak(peak: Peak) {
  return peak.changeType === "NOMINAL"
    ? "+" + toRupiah(peak.changeValue)
    : "+" + peak.changeValue + "%"
}

export default function PriceBreakdown({ nights }: { nights: Nights }) {
  return (
    <div className="flex flex-col gap-2">
      {/* em: scales with the parent (smaller inside RoomSummary) */}
      <div className="text-[1.25em] font-bold">Rincian Harga</div>
      {/* One grid for all rows so dates, badges and prices line up in columns */}
      <div className="grid grid-cols-[max-content_1fr_auto] items-center gap-x-4 gap-y-2">
        {nights.map((night) => (
          <div key={night.date.toISOString()} className="contents">
            <div className="tabular-nums">{formatDate(night.date)}</div>
            <div>{night.peak && <Badge variant="default">{formatPeak(night.peak)}</Badge>}</div>
            <div
              className={cn("text-right tabular-nums", night.peak ? "font-bold" : "font-normal")}
            >
              {toRupiah(night.price)}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
