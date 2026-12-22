import type { LandingHome, LandingStay } from "../schemas"

const stays: LandingStay[] = [
  {
    name: "Villa Kayu Ubud",
    location: "Gianyar, Bali",
    type: "Villa",
    reviewCount: 12,
    price: 1_250_000,
    placeholderColor: "#AAB9B1",
  },
  {
    name: "Rumah Sawah Ubud",
    location: "Ubud, Bali",
    type: "Villa",
    reviewCount: 8,
    price: 950_000,
    placeholderColor: "#C2B49D",
  },
  {
    name: "Pondok Asri",
    location: "Gianyar, Bali",
    type: "Guest house",
    reviewCount: 6,
    price: 725_000,
    placeholderColor: "#AEB8C5",
  },
  {
    name: "Kebun Teduh",
    location: "Ubud, Bali",
    type: "Villa",
    reviewCount: 9,
    price: 1_100_000,
    placeholderColor: "#B7B6A1",
  },
  {
    name: "Paviliun Pagi",
    location: "Gianyar, Bali",
    type: "Guest house",
    reviewCount: 5,
    price: 680_000,
    placeholderColor: "#B8A9A3",
  },
  {
    name: "Sari Hillside",
    location: "Ubud, Bali",
    type: "Villa",
    reviewCount: 11,
    price: 1_450_000,
    placeholderColor: "#A9B6AD",
  },
]

export const landingHomeMockData: LandingHome = {
  popularPlacesToStay: stays.slice(0, 8),
  lowestPriceStays: [...stays].sort((first, second) => first.price - second.price),
  priceDrops: [...stays].sort((first, second) => first.price - second.price),
}
