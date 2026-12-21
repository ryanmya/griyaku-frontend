import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { uploadProof } from "../api"
import { orderKeys } from "../query-keys"

export function usePaymentProof() {
  const useQuery = useQueryClient()

  return useMutation({
    mutationFn: ({ id, file }: { id: string; file: File }) => uploadProof(id, file),
    onSuccess: (order) => {
      useQuery.setQueryData(orderKeys.detail(order.id), order)
      useQuery.invalidateQueries({ queryKey: orderKeys.all })
      toast.success("Upload bukti berhasil")
    },
  })
}
