import axios from "axios"
import { env } from "@/lib/env"
import { useAuthStore } from "@/lib/auth"

export const apiClient = axios.create({
  baseURL: env.VITE_API_URL,
  headers: { "Content-Type": "application/json" },
  timeout: 10_000,
  withCredentials: true,
})

apiClient.interceptors.request.use((config) => {
  if (!config.url?.includes("/api/auth/refresh")) {
    const accessToken = useAuthStore.getState().accessToken
    if (accessToken) config.headers.set("Authorization", `Bearer ${accessToken}`)
  }

  return config
})
