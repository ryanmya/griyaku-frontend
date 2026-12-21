import { paginationMetaSchema, paginationQuerySchema } from "@/lib/schemas/pagination"
import z from "zod"

export const priceChangeType = z.enum(["NOMINAL", "PERCENTAGE"])
export const paymentMethodSchema = z.enum(["MANUAL", "MIDTRANS"])

export const createOrderInputSchema = z.object({
  roomId: z.uuid("Invalid UUID!"),
  checkInDate: z.coerce.date().refine(
    (checkInDate) => {
      const today = new Date().setHours(0, 0, 0, 0)
      return checkInDate.getTime() >= today
    },
    { error: "check in is over today!" },
  ),
  checkOutDate: z.coerce.date(),
  totalGuests: z.coerce.number().int().min(1, "total guest must be a minium of 1 guest!"),
})

export const roomSummarySchema = z.object({
  id: z.uuid("Invalid UUID!"),
  name: z.string(),
  basePrice: z.coerce.number().int("Invalid number value!"),
  capacity: z.int(),
  propertyId: z.uuid("Invalid UUID!"),
  pictures: z.array(z.object({ pictureUrl: z.url() })),
  property: z.object({
    name: z.string(),
    address: z.string(),
    city: z.string(),
  }),
})

export const nightsSchema = z.array(
  z.object({
    date: z.coerce.date(),
    price: z.coerce.number().int(),
    peak: z
      .object({
        changeType: priceChangeType,
        changeValue: z.int(),
      })
      .nullish(),
  }),
)

export const roomQuoteSchema = z.object({
  room: roomSummarySchema,
  totalPrice: z.coerce.number().int(),
  nights: nightsSchema,
})

// Must match the backend's Prisma OrderStatus enum
export const orderStatusSchema = z.enum([
  "PENDING_PAYMENT",
  "PENDING_CONFIRMATION",
  "PROCESSED",
  "CANCELLED",
  "COMPLETED",
])

export const orderSchema = z.object({
  id: z.uuid(),
  orderNumber: z.string(),
  userId: z.uuid(),
  roomId: z.uuid(),
  status: orderStatusSchema,
  checkInDate: z.coerce.date(),
  checkOutDate: z.coerce.date(),
  totalGuests: z.int(),
  totalPrice: z.coerce.number(), // Prisma.Decimal arrives as a string in JSON
  paymentProofUrl: z.url().nullable(),
  paymentProofUploadedAt: z.coerce.date().nullable(),
  paymentExpiredAt: z.coerce.date(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
})

export const orderListQuerySchema = paginationQuerySchema.extend({
  sortBy: z.enum(["createdAt", "checkInDate", "totalPrice"]).default("createdAt"),
  status: z.enum([...orderStatusSchema.options]).optional(),
  startDate: z.coerce.date().optional(),
  endDate: z.coerce.date().optional(),
  orderNumber: z.string().trim().optional(),
})

export const orderListItemSchema = orderSchema.extend({
  room: z.object({
    name: z.string(),
    property: z.object({
      name: z.string(),
      city: z.string(),
      // address: z.string(),
    }),
    pictures: z.array(z.object({ pictureUrl: z.url() })),
  }),
})

export const orderListSchema = z.object({
  data: z.array(orderListItemSchema),
  meta: paginationMetaSchema,
})

export type OrderInput = z.infer<typeof createOrderInputSchema>
export type RoomSummaryData = z.infer<typeof roomSummarySchema>
export type PriceChangeType = z.infer<typeof priceChangeType>
export type Nights = z.infer<typeof nightsSchema>
export type OrderStatus = z.infer<typeof orderStatusSchema>
export type Order = z.infer<typeof orderSchema>
export type PaymentMethod = z.infer<typeof paymentMethodSchema>
export type OrderListQuery = z.infer<typeof orderListQuerySchema>
export type OrderList = z.infer<typeof orderListSchema>
