import { z } from "zod"

// "HH:mm", e.g. 14:00
const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Use HH:mm")

const envSchema = z.object({
  VITE_API_URL: z.url(),
  VITE_GOOGLE_CLIENT_ID: z.string().optional(),
  VITE_PAYMENT_DEADLINE_MS: z.coerce.number().positive(),
  VITE_CHECK_IN_TIME: time.default("14:00"),
  VITE_CHECK_OUT_TIME: time.default("12:00"),
})

const parsed = envSchema.safeParse(import.meta.env)

if (!parsed.success) {
  console.error("Invalid environment variables:", z.flattenError(parsed.error).fieldErrors)
  throw new Error("Invalid environment variables. Check your .env file.")
}

export const env = parsed.data
