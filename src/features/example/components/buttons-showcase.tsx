import { toast } from "sonner"
import { Button } from "@/components/ui/button"

export default function ButtonsShowcase() {
  return (
    <section className="space-y-3">
      <h2 className="text-lg font-semibold">Buttons</h2>
      <div className="flex flex-wrap items-center gap-3">
        <Button onClick={() => toast.success("Pembayaran diterima")}>Pesan sekarang</Button>
        <Button variant="secondary">Simpan</Button>
        <Button variant="outline" className="border-border text-foreground">
          Lihat detail
        </Button>
        <Button variant="link" className="text-sm text-foreground underline">
          Batal
        </Button>
        <Button className="bg-muted text-muted-foreground" disabled>
          Verifikasi dulu
        </Button>
      </div>
    </section>
  )
}
