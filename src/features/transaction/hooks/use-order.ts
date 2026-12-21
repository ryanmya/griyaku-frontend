import { useQuery } from "@tanstack/react-query"
import { getOrder } from "../api"
import { orderKeys } from "../query-keys"

export function useOrder(id: string | undefined) {
  return useQuery({
    queryKey: orderKeys.detail(id ?? ""),
    queryFn: () => getOrder(id!),
    enabled: !!id,
  })
}
