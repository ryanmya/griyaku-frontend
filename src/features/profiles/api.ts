import { apiClient } from "@/lib/api-client"
import type { AuthUser } from "@/lib/auth"

export type EditProfilePayload = {
  name: string
  email: string
  profilePicture?: File
}

export type EditProfileResponse = {
  message?: string
  data?: Partial<AuthUser>
}

export async function editProfile(payload: EditProfilePayload) {
  const formData = new FormData()
  formData.append("name", payload.name)
  formData.append("email", payload.email)
  if (payload.profilePicture) {
    formData.append("profilePicture", payload.profilePicture)
  }

  return apiClient.patch<EditProfileResponse>("/api/profile/edit-data", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  })
}
