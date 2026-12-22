import { z } from "zod"

const requiredText = (message: string) => z.string().trim().min(1, message)

export const addPropertySchema = z.object({
  name: requiredText("Property name is required."),
  category: requiredText("Category is required."),
  description: requiredText("Description is required."),
  address: requiredText("Address is required."),
  province: requiredText("Choose a province from the suggestions."),
  city: requiredText("Choose a city from the suggestions."),
  latitude: z
    .string()
    .min(1, "Choose a city to set its coordinates.")
    .refine((value) => Number.isFinite(Number(value)), "Choose a valid city."),
  longitude: z
    .string()
    .min(1, "Choose a city to set its coordinates.")
    .refine((value) => Number.isFinite(Number(value)), "Choose a valid city."),
  pictureFiles: z.array(z.instanceof(File)).max(3, "Choose no more than 3 property pictures."),
  rooms: z
    .array(
      z.object({
        id: z.string(),
        name: requiredText("Room type or name is required."),
        price: z
          .string()
          .min(1, "Price is required.")
          .refine((value) => Number.isFinite(Number(value)) && Number(value) > 0, {
            message: "Enter a price greater than 0.",
          }),
        description: z.string(),
        capacity: z
          .string()
          .min(1, "Capacity is required.")
          .refine((value) => Number.isInteger(Number(value)) && Number(value) >= 1, {
            message: "Enter capacity of 1 or more.",
          }),
        pictureFiles: z
          .array(z.instanceof(File))
          .max(5, "Choose no more than 5 pictures for each room."),
      }),
    )
    .min(1, "Add at least one room type."),
})

export type AddPropertyValues = z.infer<typeof addPropertySchema>

export const propertyEditSchema = z.object({
  name: requiredText("Property name is required."),
  category: requiredText("Category is required."),
  location: requiredText("City or area is required."),
  description: z.string(),
  pictureFile: z.union([z.instanceof(File), z.null()]),
  pictureName: z.string(),
})
export type PropertyEditValues = z.infer<typeof propertyEditSchema>

export const propertyDetailsEditSchema = z.object({
  name: requiredText("Property name is required."),
  categoryId: requiredText("Select a category."),
  description: z.string(),
  province: requiredText("Province is required."),
  city: requiredText("City is required."),
  address: requiredText("Address is required."),
})
export type PropertyDetailsEditValues = z.infer<typeof propertyDetailsEditSchema>

export const roomDetailsEditSchema = z.object({
  name: requiredText("Room name is required.").max(
    255,
    "Room name must be at most 255 characters long.",
  ),
  description: z.string().trim(),
  basePrice: z
    .string()
    .min(1, "Price is required.")
    .refine((value) => Number.isFinite(Number(value)) && Number(value) > 0, {
      message: "Enter a price greater than 0.",
    })
    .refine((value) => Number(value) <= 9_999_999_999.99, {
      message: "Room base price is too large.",
    }),
  capacity: z
    .string()
    .min(1, "Capacity is required.")
    .refine((value) => Number.isInteger(Number(value)) && Number(value) >= 1, {
      message: "Room capacity must be a positive integer.",
    }),
})
export type RoomDetailsEditValues = z.infer<typeof roomDetailsEditSchema>

export const roomSchema = z.object({
  name: requiredText("Room name is required."),
  price: z
    .string()
    .min(1, "Price is required.")
    .refine((value) => Number.isFinite(Number(value)) && Number(value) > 0, {
      message: "Enter a price greater than 0.",
    }),
  description: z.string(),
})
export type RoomValues = z.infer<typeof roomSchema>

export const categorySchema = z.object({
  name: requiredText("Category name is required."),
  description: z.string(),
  primaryCategory: z.enum(["Villa", "Apartment", "House"], {
    error: "Select a primary category.",
  }),
})
export type CategoryValues = z.infer<typeof categorySchema>

export const categoryEditSchema = z.object({
  name: requiredText("Category name is required."),
  description: z.string(),
})
export type CategoryEditValues = z.infer<typeof categoryEditSchema>

export const seasonalRateSchema = z
  .object({
    name: requiredText("Rate name is required."),
    startDate: requiredText("Start date is required."),
    endDate: requiredText("End date is required."),
    adjustment: z.enum(["amount", "percentage"]),
    value: z
      .string()
      .min(1, "Rate increase is required.")
      .refine((value) => Number.isFinite(Number(value)) && Number(value) > 0, {
        message: "Enter a rate increase greater than 0.",
      }),
  })
  .refine((value) => !value.startDate || !value.endDate || value.endDate >= value.startDate, {
    path: ["endDate"],
    message: "End date must be on or after the start date.",
  })
export type SeasonalRateValues = z.infer<typeof seasonalRateSchema>
