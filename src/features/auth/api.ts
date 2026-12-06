import { apiClient } from "@/lib/api-client"
import type { CompleteSignUpFormValues } from "./schemas"

export type GoogleCredentialResponse = {
  credential: string
  clientId?: string
  select_by?: string
}

export type SignInPayload = {
  email: string
  password: string
}

export type SignUpPayload = {
  email: string
  role: "TENANT" | "USER"
}

export type CompleteSignUpPayload = CompleteSignUpFormValues & {
  token: string
}

export async function signInWithEmail(payload: SignInPayload) {
  return apiClient.post("/api/auth/sign-in", payload)
}

export async function signUpWithEmail(payload: SignUpPayload) {
  return apiClient.post("/api/auth/sign-up", payload)
}

export async function signInWithGoogle(response: GoogleCredentialResponse) {
  return apiClient.post("/api/auth/google", response, { baseURL: "" })
}

export async function completeSignUp(payload: CompleteSignUpPayload) {
  return apiClient.post("/api/auth/sign-up/complete", payload)
}
