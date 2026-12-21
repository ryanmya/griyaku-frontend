import axios from "axios"

export function getErrorMessage(error: unknown, fallback: "Terjadi kesalahan") {
  if (axios.isAxiosError<{ message?: string }>(error))
    return error.response?.data?.message ?? undefined
  return error instanceof Error ? error.message : fallback
}
