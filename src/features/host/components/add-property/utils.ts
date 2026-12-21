import type { RoomDraft } from "./types"

export const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount)

export const formatPriceInput = (value: string) =>
  value.replace(/\D/g, "").replace(/\B(?=(\d{3})+(?!\d))/g, ".")

export function createRoomDraft(): RoomDraft {
  return {
    id: `room-draft-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name: "",
    price: "",
    description: "",
    capacity: "",
    pictureFiles: [],
  }
}
