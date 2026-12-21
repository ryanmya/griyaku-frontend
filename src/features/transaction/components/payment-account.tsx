import { Button } from "@/components/ui/button"
import { copy } from "@/lib/nav-helper"

export default function PaymentAccount() {
  return (
    <div className="flex items-center justify-between rounded-2xl bg-gray-500/15 p-4">
      <div className="flex flex-col justify-center">
        <div className="">BCA . a.n Griya</div>
        <div className="text-xl font-bold">1022-9982-0979</div>
      </div>
      <Button variant={"secondary"} onClick={() => copy("102299820979")}>
        Salin
      </Button>
    </div>
  )
}
