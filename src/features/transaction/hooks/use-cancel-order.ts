import { useMutation, useQueryClient } from "@tanstack/react-query"
import { cancelOrder } from "../api"
import { orderKeys } from "../query-keys"
import { toast } from "sonner"

export function useCancelOrder() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: cancelOrder,
    onSuccess: (order) => {
      queryClient.setQueryData(orderKeys.detail(order.id), order)
      queryClient.invalidateQueries({ queryKey: orderKeys.all })
      toast.success("Pesan berhasil dibatalkan")
    },
  })
}
