import FilePicker from "@/components/shared/file-picker"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { useState, type ReactElement } from "react"
import PaymentAccount from "./payment-account"

type Props = {
  trigger?: ReactElement
  onConfirm: (file: File, close: () => void) => void
  loading?: boolean
}

export default function PaymentDialog({ trigger, onConfirm, loading = false }: Props) {
  const [proof, setProof] = useState<File | null>(null)
  const [open, setOpen] = useState<boolean>(false)
  return (
    <Dialog disablePointerDismissal open={open} onOpenChange={setOpen}>
      <DialogTrigger render={trigger ?? <Button variant="default">Bayar</Button>}></DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Upload Bukti Pembayaran</DialogTitle>
          <DialogDescription>Lakukan pembayaran kemudian unggah bukti</DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-4 p-4">
          <PaymentAccount />
          <FilePicker
            value={proof}
            onChange={setProof}
            accept={["image/jpeg", "image/png"]}
            maxSize={1024 * 1024}
            hint="JPG atau PNG, maks. 1MB"
          />
        </div>
        <DialogFooter className="flex flex-row">
          <Button variant="secondary" className="flex-1" disabled={loading}>
            Tutup
          </Button>
          <Button
            variant="default"
            className="flex-1"
            disabled={loading || !proof}
            onClick={() => proof && onConfirm(proof, () => setOpen(false))}
          >
            Kirim bukti
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
