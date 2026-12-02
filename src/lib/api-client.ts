import axios from "axios"
import { env } from "@/lib/env"

export const apiClient = axios.create({
  baseURL: env.VITE_API_URL,
  headers: { "Content-Type": "application/json" },
  timeout: 10_000,
})
