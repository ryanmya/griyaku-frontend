import type { OrderListQuery } from "./schemas"

export const orderKeys = {
  all: ["orders"] as const,
  detail: (id: string) => ["orders", "detail", id] as const,
  details: () => [...orderKeys.all, "detail"] as const,
  list: (query: OrderListQuery) => ["orders", "list", query] as const,
  lists: () => [...orderKeys.all, "list"] as const,
}
