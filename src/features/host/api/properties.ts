import axios from "axios"
import { z } from "zod"
import type { HostProperty } from "../types"
import { apiClient } from "@/lib/api-client"
import { categoryTypeLabels } from "./categories"

export type CreatePropertyRoomsPayload = {
  categoryId: string
  name: string
  description: string
  province: string
  city: string
  address: string
  latitude: string
  longitude: string
  propertyPictures: File[]
  rooms: {
    name: string
    description?: string
    basePrice: number
    capacity: number
    roomPictures: File[]
  }[]
}

export type AddRoomToPropertyPayload = {
  name: string
  description: string | null
  basePrice: number
  capacity: number
  roomPictures: File[]
}

export type UpdateRoomPayload = AddRoomToPropertyPayload & {
  id: string
  pictureIdsToDelete?: string[]
}

export type UpdatePropertyPayload = {
  id: string
  categoryId: string
  name: string
  description: string
  province: string
  city: string
  address: string
  latitude: string
  longitude: string
  pictureIdsToDelete: string[]
  propertyPictures: File[]
}

const hostPropertiesResponseSchema = z.object({
  properties: z.array(
    z.object({
      id: z.string().optional(),
      name: z.string(),
      description: z.string().nullable().optional(),
      category: z.object({
        name: z.string(),
        categoryType: z.enum(["VILLA", "APARTMENT", "HOUSE"]),
      }),
      province: z.string(),
      city: z.string(),
      picture: z.string().nullable().optional(),
      roomCount: z.number(),
    }),
  ),
  meta: z.object({
    page: z.number(),
    limit: z.number(),
    total: z.number(),
    totalPages: z.number(),
  }),
})

const hostRoomDetailsSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string().nullable().optional(),
  basePrice: z.coerce.number().finite(),
  capacity: z.coerce.number().int().positive(),
  pictures: z
    .array(
      z.object({
        id: z.string(),
        pictureUrl: z.string(),
      }),
    )
    .default([]),
})

const hostPropertyDetailsSchema = z.object({
  id: z.string(),
  tenantId: z.string(),
  categoryId: z.string(),
  name: z.string(),
  description: z.string().nullable().optional(),
  province: z.string(),
  city: z.string(),
  address: z.string(),
  latitude: z.union([z.string(), z.number()]).transform(String).nullable().optional(),
  longitude: z.union([z.string(), z.number()]).transform(String).nullable().optional(),
  category: z.object({
    id: z.string(),
    name: z.string(),
    categoryType: z.enum(["VILLA", "APARTMENT", "HOUSE"]),
  }),
  pictures: z
    .array(
      z.object({
        id: z.string(),
        pictureUrl: z.string(),
        isPrimary: z.boolean().optional(),
      }),
    )
    .default([]),
  rooms: z.array(hostRoomDetailsSchema).default([]),
})

export type HostPropertyDetails = z.infer<typeof hostPropertyDetailsSchema>
export type HostRoomDetails = HostPropertyDetails["rooms"][number]

export async function getHostProperties(page: number, signal?: AbortSignal) {
  const response = await apiClient.get("/api/properties-rooms", {
    params: { page, limit: 2, order: "desc" },
    signal,
  })
  const result = hostPropertiesResponseSchema.safeParse(response.data.data ?? response.data)

  if (!result.success) {
    throw new Error("The properties response has an unexpected format.")
  }

  return {
    properties: result.data.properties.map((property, index): HostProperty => {
      const categoryLabel = `${property.category.name} - ${categoryTypeLabels[property.category.categoryType]}`
      return {
        id: property.id ?? `property-page-${page}-${index}`,
        apiId: property.id,
        name: property.name,
        category: categoryLabel,
        categoryLabel,
        location: `${property.city}, ${property.province}`,
        description: property.description ?? "",
        pictureName: property.picture ? "Property photo" : "",
        pictureNames: property.picture ? [property.picture] : [],
        pictureUrl: property.picture ?? undefined,
        province: property.province,
        city: property.city,
        roomCount: property.roomCount,
        rooms: [],
      }
    }),
    meta: result.data.meta,
  }
}

export async function getHostPropertyDetails(id: string, signal?: AbortSignal) {
  const response = await apiClient.get(`/api/properties-rooms/${encodeURIComponent(id)}`, {
    signal,
  })
  const result = hostPropertyDetailsSchema.safeParse(response.data.data)

  if (!result.success) {
    throw new Error("The property details response has an unexpected format.")
  }

  return result.data
}

export async function updatePropertyDetails(payload: UpdatePropertyPayload) {
  const formData = new FormData()
  formData.append("id", payload.id)
  formData.append("categoryId", payload.categoryId)
  formData.append("name", payload.name)
  formData.append("description", payload.description)
  formData.append("province", payload.province)
  formData.append("city", payload.city)
  formData.append("address", payload.address)
  formData.append("latitude", payload.latitude)
  formData.append("longitude", payload.longitude)
  if (payload.pictureIdsToDelete.length > 0) {
    formData.append("pictureIdsToDelete", JSON.stringify(payload.pictureIdsToDelete))
  }
  payload.propertyPictures.forEach((file) => formData.append("propertyPictures", file))

  await apiClient.patch("/api/properties/edit", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  })
}

export async function deletePropertyFromHost(propertyId: string): Promise<string> {
  const response = await apiClient.delete<{ message?: string }>(
    `/api/properties/delete/${encodeURIComponent(propertyId)}`,
  )
  console.log("Delete property response:", response.data)
  return response.data.message ?? "Property deleted."
}

export async function addRoomToProperty(propertyId: string, payload: AddRoomToPropertyPayload) {
  const formData = new FormData()
  formData.append("name", payload.name)
  if (payload.description !== null) {
    formData.append("description", payload.description)
  }
  formData.append("basePrice", String(payload.basePrice))
  formData.append("capacity", String(payload.capacity))
  payload.roomPictures.forEach((file) => formData.append("roomPictures[0]", file))

  const response = await apiClient.post<{ data?: unknown }>(
    `/api/rooms/add/${encodeURIComponent(propertyId)}`,
    formData,
    { headers: { "Content-Type": "multipart/form-data" } },
  )
  const result = hostRoomDetailsSchema.safeParse(response.data.data)

  if (!result.success) {
    throw new Error("The room response has an unexpected format.")
  }

  return result.data
}

export async function updateRoomInProperty(propertyId: string, payload: UpdateRoomPayload) {
  const formData = new FormData()
  formData.append("id", payload.id)
  formData.append("name", payload.name)
  if (payload.description !== null) {
    formData.append("description", payload.description)
  }
  formData.append("basePrice", String(payload.basePrice))
  formData.append("capacity", String(payload.capacity))
  if (payload.pictureIdsToDelete && payload.pictureIdsToDelete.length > 0) {
    formData.append("pictureIdsToDelete", JSON.stringify(payload.pictureIdsToDelete))
  }
  payload.roomPictures.forEach((file) => formData.append("roomPictures[0]", file))

  const response = await apiClient.patch<{ data?: unknown }>(
    `/api/rooms/edit/${encodeURIComponent(propertyId)}`,
    formData,
    { headers: { "Content-Type": "multipart/form-data" } },
  )
  const result = hostRoomDetailsSchema.safeParse(response.data.data)

  if (!result.success) {
    throw new Error("The updated room response has an unexpected format.")
  }

  return result.data
}

export async function deleteRoomFromProperty(roomId: string) {
  await apiClient.delete(`/api/rooms/delete/${encodeURIComponent(roomId)}`)
}

export async function createPropertyRooms(payload: CreatePropertyRoomsPayload) {
  const formData = new FormData()
  formData.append("categoryId", payload.categoryId)
  formData.append("name", payload.name)
  formData.append("description", payload.description)
  formData.append("province", payload.province)
  formData.append("city", payload.city)
  formData.append("address", payload.address)
  formData.append("latitude", payload.latitude)
  formData.append("longitude", payload.longitude)
  formData.append(
    "rooms",
    JSON.stringify(
      payload.rooms.map((room) => ({
        name: room.name,
        ...(room.description !== undefined ? { description: room.description } : {}),
        basePrice: room.basePrice,
        capacity: room.capacity,
      })),
    ),
  )

  payload.propertyPictures.forEach((file) => formData.append("propertyPictures", file))

  payload.rooms.forEach((room, index) => {
    room.roomPictures.forEach((file) => formData.append(`roomPictures[${index}]`, file))
  })

  try {
    const response = await apiClient.post<{ data?: { id?: string } }>(
      "/api/properties-rooms",
      formData,
      {
        headers: { "Content-Type": "multipart/form-data" },
        timeout: 120_000,
      },
    )

    return response.data.data
  } catch (error) {
    if (
      axios.isAxiosError(error) &&
      (error.code === "ECONNABORTED" || error.code === "ETIMEDOUT")
    ) {
      throw new Error(
        "Property upload timed out. Try smaller images, then check whether the property was created before retrying.",
        { cause: error },
      )
    }

    throw error
  }
}
