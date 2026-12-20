import { apiClient } from "@/lib/api-client"
import {
  orderListSchema,
  orderSchema,
  roomQuoteSchema,
  roomSummarySchema,
  type OrderInput,
  type OrderList,
  type OrderListQuery,
} from "./schemas"
import { toDateParam } from "@/lib/date"

export async function getRoomSummary(id: string) {
  const getRoom = await apiClient.get("/api/orders/rooms/" + id)
  return roomSummarySchema.parse(getRoom.data.data)
}

export async function getRoomQuote(input: OrderInput) {
  const res = await apiClient.post("/api/orders/quote", {
    ...input,
    checkInDate: toDateParam(input.checkInDate),
    checkOutDate: toDateParam(input.checkOutDate),
  })
  return roomQuoteSchema.parse(res.data.data)
}

export async function createOrder(input: OrderInput) {
  const res = await apiClient.post("/api/orders", {
    ...input,
    checkInDate: toDateParam(input.checkInDate),
    checkOutDate: toDateParam(input.checkOutDate),
  })
  return orderSchema.parse(res.data.data)
}

export async function getOrder(id: string) {
  const res = await apiClient.get("/api/orders/" + id)
  return orderSchema.parse(res.data.data)
}

export async function cancelOrder(id: string) {
  const res = await apiClient.patch("/api/orders/" + id + "/cancel")
  return orderSchema.parse(res.data.data)
}

export async function uploadProof(id: string, file: File) {
  const form = new FormData()
  form.append("paymentProof", file)

  const res = await apiClient.post("/api/orders/" + id + "/payment-proof", form, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  })
  return orderSchema.parse(res.data.data)
}

export const getOrders = (query: OrderListQuery): Promise<OrderList> =>
  apiClient.get("/api/orders", { params: query }).then((r) => orderListSchema.parse(r.data))
