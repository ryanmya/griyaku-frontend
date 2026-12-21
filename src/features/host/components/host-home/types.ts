export type PeakRate = {
  id: string
  propertyId: string
  roomId: string
  name: string
  startDate: string
  endDate: string
  adjustment: "amount" | "percentage"
  value: number
}

export type ManagementTab = "properties" | "categories" | "availability"
export type FieldErrors = Record<string, string>
export type RoomForm = { name: string; price: string; description: string }
export type PropertyForm = {
  name: string
  category: string
  location: string
  description: string
  pictureName: string
}
export type RateForm = {
  name: string
  startDate: string
  endDate: string
  adjustment: "amount" | "percentage"
  value: string
}