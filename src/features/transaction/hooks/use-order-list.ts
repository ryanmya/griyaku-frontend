import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { orderKeys } from "../query-keys"
import { getOrders } from "../api"
import type { OrderListQuery } from "../schemas"

export function useOrderList(query: OrderListQuery | undefined) {
  return useQuery({
    queryKey: orderKeys.list(query!),
    queryFn: () => getOrders(query!),
    placeholderData: keepPreviousData,
  })
}
