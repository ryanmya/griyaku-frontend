import { env } from "@/lib/env"
import { cn } from "@/lib/utils"

// TODO: dummy rules. Replace with the property's rules once the backend provides them.
const rules = [
  {
    title: "Check-in & check-out",
    description: `Check-in mulai ${env.VITE_CHECK_IN_TIME}, check-out sebelum ${env.VITE_CHECK_OUT_TIME}.`,
  },
  {
    title: "Identitas",
    description: "Tunjukkan KTP atau paspor yang sesuai dengan nama pemesan saat check-in.",
  },
  {
    title: "Dilarang merokok",
    description: "Merokok hanya diperbolehkan di area luar ruangan yang disediakan.",
  },
  {
    title: "Hewan peliharaan",
    description: "Hewan peliharaan tidak diperbolehkan.",
  },
  {
    title: "Jam tenang",
    description: "Harap menjaga ketenangan antara pukul 22:00 – 07:00.",
  },
  {
    title: "Jumlah tamu",
    description: "Tamu tidak boleh melebihi kapasitas kamar yang dipesan.",
  },
]

export default function PropertyRules({ className }: { className?: string }) {
  return (
    <section className={cn("flex flex-col gap-3", className)}>
      <div className="text-xl font-bold">Aturan Properti</div>
      <ul className="grid gap-3 lg:grid-cols-2">
        {rules.map((rule) => (
          <li key={rule.title} className="rounded-2xl border border-gray-500/15 p-4">
            <div className="font-semibold">{rule.title}</div>
            <div className="text-sm text-muted-foreground">{rule.description}</div>
          </li>
        ))}
      </ul>
    </section>
  )
}
