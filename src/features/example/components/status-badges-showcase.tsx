import { Badge } from "@/components/ui/badge"

const statuses = [
  { label: "Menunggu Pembayaran", className: "bg-accent text-accent-foreground" },
  { label: "Menunggu Konfirmasi", className: "bg-info/10 text-info" },
  { label: "Diproses", className: "bg-success/10 text-success" },
  { label: "Dikonfirmasi", className: "bg-success text-success-foreground" },
  { label: "Dibatalkan", className: "bg-destructive/10 text-destructive" },
]

export default function StatusBadgesShowcase() {
  return (
    <section className="space-y-3">
      <h2 className="text-lg font-semibold">Order status</h2>
      <div className="flex flex-wrap gap-2">
        {statuses.map((s) => (
          <Badge key={s.label} className={`h-7 gap-1.5 rounded-full px-3 text-xs ${s.className}`}>
            <span className="size-1.5 rounded-full bg-current" />
            {s.label}
          </Badge>
        ))}
      </div>
    </section>
  )
}
