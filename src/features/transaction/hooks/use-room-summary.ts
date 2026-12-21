import { useQuery } from "@tanstack/react-query"
import { getRoomQuote, getRoomSummary } from "../api"
import type { OrderInput } from "../schemas"

export function useRoomSummary(id: string | undefined) {
  return useQuery({
    queryKey: ["room-summary", id],
    queryFn: () => getRoomSummary(id!),
    enabled: !!id,
  })
}

export function useRoomQuote(input: OrderInput | undefined) {
  return useQuery({
    queryKey: ["room-quote", input],
    queryFn: () => getRoomQuote(input!),
    enabled: !!input,
  })
}
