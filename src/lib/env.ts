import { z } from "zod"

const envSchema = z.object({
  VITE_API_URL: z.url(),
  VITE_GOOGLE_CLIENT_ID: z.string().optional(),
})

const parsed = envSchema.safeParse(import.meta.env)

if (!parsed.success) {
  console.error("Invalid environment variables:", z.flattenError(parsed.error).fieldErrors)
  throw new Error("Invalid environment variables. Check your .env file.")
}

export const env = parsed.data
