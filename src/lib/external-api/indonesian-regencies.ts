import { z } from "zod"

const regencyResponseSchema = z.object({
  entities: z.array(
    z.object({
      id: z.string(),
      name_en: z.string(),
      parent_name_en: z.string(),
      lat: z.number(),
      lon: z.number(),
    }),
  ),
})

export type IndonesianRegency = z.infer<typeof regencyResponseSchema>["entities"][number]

export async function getIndonesianRegencies(signal?: AbortSignal) {
  const response = await fetch("https://api.openadmindata.org/api/v1/id/regency.json", {
    signal,
    credentials: "omit",
  })

  if (!response.ok) {
    throw new Error(`Unable to load Indonesian regencies (${response.status}).`)
  }

  const payload: unknown = await response.json()
  const result = regencyResponseSchema.safeParse(payload)

  if (!result.success) {
    throw new Error("The Indonesian regency response has an unexpected format.")
  }

  return result.data.entities
}
