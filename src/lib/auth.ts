import { create } from "zustand"

export type AuthUser = {
  id: string
  role: string
  name: string
  email: string
  avatarUrl?: string | null
  isVerified?: boolean
  provider?: string | null
  createdAt?: string
  updatedAt?: string
}

export type AuthApiData = {
  accessToken?: string
  token?: string
  user?: AuthUser
}

type AuthState = {
  accessToken: string | null
  user: AuthUser | null
  isInitialized: boolean
  setAccessToken: (accessToken: string) => void
  setUser: (user: AuthUser) => void
  setAuth: (accessToken: string, user: AuthUser) => void
  clearAuth: () => void
  setInitialized: (isInitialized: boolean) => void
}

export const useAuthStore = create<AuthState>((set) => ({
  accessToken: null,
  user: null,
  isInitialized: false,
  setAccessToken: (accessToken) => set({ accessToken }),
  setUser: (user) => set({ user }),
  setAuth: (accessToken, user) => set({ accessToken, user }),
  clearAuth: () => set({ accessToken: null, user: null }),
  setInitialized: (isInitialized) => set({ isInitialized }),
}))

export function getAccessToken(data: AuthApiData) {
  const accessToken = data.accessToken ?? data.token
  if (!accessToken) {
    throw new Error("Authentication response did not contain an access token.")
  }

  return accessToken;
}

export function setAuthFromResponse(data: AuthApiData) {
  if (!data.user) {
    throw new Error("Authentication response did not contain a user profile.")
  }

  useAuthStore.getState().setAuth(getAccessToken(data), data.user);
}
