export type PropertyDraft = {
  name: string
  category: string
  description: string
  address: string
  province: string
  city: string
  latitude: string
  longitude: string
  pictureFiles: File[]
}

export type RoomDraft = {
  id: string
  name: string
  price: string
  description: string
  capacity: string
  pictureFiles: File[]
}

export type PropertyStep = 1 | 2 | 3
export type FieldErrors = Record<string, string>
