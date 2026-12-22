import { z } from "zod"

export const landingStaySchema = z.object({
  name: z.string(),
  location: z.string(),
  type: z.string(),
  reviewCount: z.number(),
  price: z.number(),
  placeholderColor: z.string(),
})

export const landingHomeSchema = z.object({
  popularPlacesToStay: landingStaySchema.array(),
  lowestPriceStays: landingStaySchema.array(),
  priceDrops: landingStaySchema.array(),
})

export type LandingStay = z.infer<typeof landingStaySchema>
export type LandingHome = z.infer<typeof landingHomeSchema>
