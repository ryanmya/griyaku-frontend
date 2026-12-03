import { Badge } from "@/components/ui/badge"

export default function ListingCardShowcase() {
  return (
    <section className="space-y-3">
      <h2 className="text-lg font-semibold">Listing card</h2>
      <article className="w-full max-w-64 space-y-2">
        <div className="relative aspect-square rounded-3xl bg-muted">
          <Badge className="absolute top-3 left-3 rounded-full bg-background text-accent-foreground">
            Harga libur
          </Badge>
        </div>
        <div className="flex justify-between text-sm">
          <span className="font-semibold">Gianyar, Bali</span>
          <span className="text-muted-foreground">12 ulasan</span>
        </div>
        <p className="text-sm text-muted-foreground">Villa Kayu Ubud · Villa</p>
        <p className="text-sm">
          <span className="font-semibold text-price">Rp 1.250.000</span>
          <span className="text-muted-foreground"> / malam</span>
        </p>
      </article>
    </section>
  )
}
