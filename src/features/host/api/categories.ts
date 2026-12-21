import { z } from "zod"
import type { CategoryDetails, PrimaryCategory } from "../components/host-home/types"
import { apiClient } from "@/lib/api-client"

export type ApiCategoryType = "VILLA" | "APARTMENT" | "HOUSE"

export const categoryTypeLabels: Record<ApiCategoryType, PrimaryCategory> = {
  VILLA: "Villa",
  APARTMENT: "Apartment",
  HOUSE: "House",
}

export const categoryTypeValues: Record<PrimaryCategory, ApiCategoryType> = {
  Villa: "VILLA",
  Apartment: "APARTMENT",
  House: "HOUSE",
}

export type CreateCategoryPayload = Pick<CategoryDetails, "categoryType" | "name"> & {
  description?: string
}

const userPropertyCategoriesSchema = z.array(
  z.object({
    id: z.string(),
    categoryType: z.enum(["VILLA", "APARTMENT", "HOUSE"]),
    name: z.string(),
    description: z.string().nullable().optional(),
    propertyCount: z.number().optional(),
  }),
)

export type UserPropertyCategory = Omit<
  z.infer<typeof userPropertyCategoriesSchema>[number],
  "categoryType"
> & {
  categoryType: PrimaryCategory
}

export async function getUserPropertyCategories(signal?: AbortSignal) {
  const response = await apiClient.get("/api/property-categories/user", { signal })
  const result = userPropertyCategoriesSchema.safeParse(response.data.data)

  if (!result.success) {
    throw new Error("The property categories response has an unexpected format.")
  }

  return result.data.map((category): UserPropertyCategory => ({
    ...category,
    categoryType: categoryTypeLabels[category.categoryType],
  }))
}

export async function createCategory(payload: CreateCategoryPayload) {
  const response = await apiClient.post<{ data?: { id?: string } }>(
    "/api/property-categories/add",
    {
      ...payload,
      categoryType: categoryTypeValues[payload.categoryType],
    },
  )

  return response.data.data?.id
}

export async function updateCategory(id: string, payload: CreateCategoryPayload) {
  return apiClient.patch(`/api/property-categories/${encodeURIComponent(id)}`, {
    ...payload,
    categoryType: categoryTypeValues[payload.categoryType],
  })
}

export async function deleteCategory(id: string) {
  return apiClient.delete(`/api/property-categories/${encodeURIComponent(id)}`)
}
