import { showcaseItemSchema, type ShowcaseItem } from "./schemas"

const mockItems: ShowcaseItem[] = [
  { name: "button A", description: "lorem ipsum", status: "stable" },
]

export async function getShowcaseItems() {
  await new Promise((r) => setTimeout(r, 500))
  return showcaseItemSchema.array().parse(mockItems)
}
