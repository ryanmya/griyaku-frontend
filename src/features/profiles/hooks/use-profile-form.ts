import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { editProfileSchema, type EditProfileFormValues } from "../schemas"

export function useProfileForm(defaultValues: EditProfileFormValues) {
  return useForm<EditProfileFormValues>({
    resolver: zodResolver(editProfileSchema),
    defaultValues,
    mode: "onChange",
  })
}
