import RadioCardGroup, {
  type RadioCardOption,
  type RadioCardSize,
} from "@/components/shared/radio-card-group"
import type { PaymentMethod } from "../schemas"
import PaymentAccount from "./payment-account"

const options: RadioCardOption<PaymentMethod>[] = [
  {
    value: "MIDTRANS",
    label: "Midtrans",
    description: "VA, QRIS, e-wallet · otomatis · ≤ 2 jam",
  },
  {
    value: "MANUAL",
    label: "Transfer manual",
    description: "Upload bukti ≤ 1 jam · dicek tenant",
  },
]

type Props = {
  value: PaymentMethod
  onValueChange: (method: PaymentMethod) => void
  orientation?: "vertical" | "horizontal"
  size?: RadioCardSize
  className?: string
}

export default function PaymentMethodPicker({ orientation = "vertical", ...props }: Props) {
  return (
    <div className="flex flex-col gap-3">
      <div className="font-bold">Pilih cara bayar</div>
      {/* orientation only affects the radio cards; account info always sits below */}
      <RadioCardGroup options={options} orientation={orientation} {...props} />
      {props.value === "MANUAL" && <PaymentAccount />}
    </div>
  )
}
