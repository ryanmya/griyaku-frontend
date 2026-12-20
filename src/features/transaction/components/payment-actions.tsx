import type { ComponentProps } from "react"
import GriyaLoader from "@/components/shared/griya-loader"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import type { PaymentMethod } from "../schemas"
import PaymentDialog from "./payment-dialog"

type Props = {
  method: PaymentMethod
  onCancel: () => void
  onUpload: (file: File, close: () => void) => void
  isCancelling: boolean
  isUploading: boolean
  /** fixed: sticky bar at the bottom of the screen (mobile). block: sits in the page flow. */
  position?: "fixed" | "block"
  className?: string
  /** Defaults to "xl" when fixed, "default" when block. */
  /** Extra classes for every button, merged after the position preset. */
  buttonClassName?: string
  buttonSize?: ComponentProps<typeof Button>["size"]
}

const positions = {
  fixed:
    "fixed inset-x-0 bottom-0 z-40 border-t bg-background p-4 pb-[calc(1rem+env(safe-area-inset-bottom))]",
  // stacks the buttons so they fit a narrow column (e.g. a desktop sidebar)
  block: "",
}

export default function PaymentActions({
  method,
  onCancel,
  onUpload,
  isCancelling,
  isUploading,
  position = "fixed",
  className,
  buttonSize,
  buttonClassName,
}: Props) {
  const size = buttonSize ?? (position === "fixed" ? "xl" : "default")
  // fixed (mobile bar): stretch buttons evenly with larger text
  const buttonClass = cn(position === "fixed" && "flex-1 text-base", buttonClassName)
  return (
    <div className={cn("flex w-full min-w-0 gap-3", positions[position], className)}>
      {isCancelling ? (
        <div className="flex flex-1 items-center justify-center">
          <GriyaLoader className="size-20" />
        </div>
      ) : (
        <>
          <Button variant="destructive" size={size} className={buttonClass} onClick={onCancel}>
            Batalkan
          </Button>
          {method === "MANUAL" ? (
            <PaymentDialog
              trigger={
                <Button variant="default" size={size} className={buttonClass}>
                  Upload bukti pembayaran
                </Button>
              }
              loading={isUploading}
              onConfirm={onUpload}
            />
          ) : (
            <Button size={size} className={buttonClass}>
              Bayar sekarang
            </Button>
          )}
        </>
      )}
    </div>
  )
}
