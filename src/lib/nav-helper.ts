import { toast } from "sonner"

export async function copy(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    toast.success("Disalin")
  } catch {
    toast.error("Gagal meyalin")
  }
}
