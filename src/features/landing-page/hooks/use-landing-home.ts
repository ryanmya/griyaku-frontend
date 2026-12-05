import { useQuery } from "@tanstack/react-query"
import { getLandingHome } from "../api"

export function useLandingHome() {
  return useQuery({ queryKey: ["landing-home"], queryFn: getLandingHome })
}
