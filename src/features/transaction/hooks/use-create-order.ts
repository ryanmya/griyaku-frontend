import { paths } from "@/lib/paths"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { generatePath, useNavigate } from "react-router"
import { toast } from "sonner"
import { createOrder } from "../api"
import { orderKeys } from "../query-keys"

export function useCreateOrder() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: createOrder,
    onSuccess: (order) => {
      queryClient.invalidateQueries({ queryKey: orderKeys.all })
      toast.success("Pesanan berhasil dibuat")
      queryClient.setQueryData(orderKeys.detail(order.id), order)

      navigate(generatePath(paths.orderDetail, { id: order.id }), { replace: true })
    },
  })
}
