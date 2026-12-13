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
  name: string
  category: string
  location: string
  description: string
  pictureName: string
  pictureNames?: string[]
  province?: string
  city?: string
  latitude?: number
  longitude?: number
  rooms: HostRoom[]
}
