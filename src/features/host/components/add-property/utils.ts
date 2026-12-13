import type { FieldErrors, PropertyDraft, RoomDraft } from "./types"

export const propertyCategories = ["Villa", "Guest House", "Apartment"]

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
    pictureNames: [],
  }
}

export function validatePropertyFields(
  property: PropertyDraft,
  provinceQuery: string,
  cityQuery: string,
): FieldErrors {
  const errors: FieldErrors = {}
  if (!property.name.trim()) errors.name = "Property name is required."
  if (!property.category.trim()) errors.category = "Category is required."
  if (!property.province.trim()) {
    errors.province = provinceQuery.trim()
      ? "Choose a province from the suggestions."
      : "Province is required."
  }
  if (!property.city.trim()) {
    errors.city = cityQuery.trim() ? "Choose a city from the suggestions." : "City is required."
  }
  if (!property.description.trim()) errors.description = "Description is required."

  const longitude = Number(property.longitude)
  if (!property.longitude.trim()) {
    errors.longitude = "Longitude is required."
  } else if (!Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
    errors.longitude = "Enter a valid longitude between -180 and 180."
  }

  const latitude = Number(property.latitude)
  if (!property.latitude.trim()) {
    errors.latitude = "Latitude is required."
  } else if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90) {
    errors.latitude = "Enter a valid latitude between -90 and 90."
  }

  return errors
}

export function validateRoomFields(rooms: RoomDraft[]): FieldErrors {
  const errors: FieldErrors = {}
  rooms.forEach((room) => {
    if (!room.name.trim()) errors[`${room.id}.name`] = "Room type or name is required."
    if (!room.description.trim()) errors[`${room.id}.description`] = "Description is required."

    const price = Number(room.price)
    if (!room.price.trim()) {
      errors[`${room.id}.price`] = "Price is required."
    } else if (!Number.isFinite(price) || price <= 0) {
      errors[`${room.id}.price`] = "Enter a price greater than 0."
    }

    const capacity = Number(room.capacity)
    if (!room.capacity.trim()) {
      errors[`${room.id}.capacity`] = "Capacity is required."
    } else if (!Number.isInteger(capacity) || capacity < 1) {
      errors[`${room.id}.capacity`] = "Enter capacity of 1 room."
    }
  })
  return errors
}
