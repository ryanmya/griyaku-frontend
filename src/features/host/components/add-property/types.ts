export type PropertyDraft = {
  name: string
  category: string
  description: string
  province: string
  city: string
  latitude: string
  longitude: string
}

export type RoomDraft = {
  id: string
  name: string
  price: string
  description: string
  capacity: string
  pictureNames: string[]
}

export type PropertyStep = 1 | 2 | 3
export type FieldErrors = Record<string, string>
