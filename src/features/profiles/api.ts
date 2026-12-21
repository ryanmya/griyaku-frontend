import { apiClient } from "@/lib/api-client"

export type EditProfilePayload = {
  name: string
  email: string
  profilePicture?: File
}

export type EditProfileResponse = {
  message?: string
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
