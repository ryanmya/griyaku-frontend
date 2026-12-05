import { landingHomeMockData } from "./data/home"
import { landingHomeSchema } from "./schemas"

export async function getLandingHome() {
  return landingHomeSchema.parse(landingHomeMockData)
}
