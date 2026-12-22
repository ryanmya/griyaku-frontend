export type HostRoom = {
  id: string
  name: string
  price: number
  description: string
  capacity?: number
  pictureNames?: string[]
}

export type HostProperty = {
  id: string
  apiId?: string
  name: string
  category: string
  categoryLabel?: string
  location: string
  description: string
  pictureName: string
  pictureNames?: string[]
  pictureUrl?: string
  roomCount?: number
  address?: string
  province?: string
  city?: string
  latitude?: number
  longitude?: number
  rooms: HostRoom[]
}
