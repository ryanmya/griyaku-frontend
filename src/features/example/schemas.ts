import z from "zod"

export const showcaseItemSchema = z.object({
  name: z.string(),
  description: z.string(),
  status: z.enum(["stable", "beta"]),
})

export type ShowcaseItem = z.infer<typeof showcaseItemSchema>
