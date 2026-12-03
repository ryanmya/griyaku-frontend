import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

const field = "h-11 rounded-lg border-transparent bg-muted px-4 text-sm"

export default function InputsShowcase() {
  return (
    <section className="max-w-sm space-y-3">
      <h2 className="text-lg font-semibold">Inputs</h2>
      <div className="space-y-1.5">
        <Label htmlFor="email">Email</Label>
        <Input id="email" placeholder="rina@mail.com" className={field} />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="password">Kata sandi</Label>
        <Input id="password" type="password" aria-invalid className={field} />
        <p className="text-xs text-destructive">Minimal 8 karakter, satu angka.</p>
      </div>
    </section>
  )
}
