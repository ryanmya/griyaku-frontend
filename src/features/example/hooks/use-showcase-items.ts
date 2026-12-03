import { useQuery } from "@tanstack/react-query"
import { getShowcaseItems } from "../api"

export function useShowcaseItems() {
  return useQuery({ queryKey: ["showcase-items"], queryFn: getShowcaseItems })
}
