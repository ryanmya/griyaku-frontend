import { z } from "zod"

export const editProfileSchema = z.object({
  name: z.string().trim().min(1, "Name is required."),
  email: z
    .string()
    .trim()
    .min(1, "Email is required.")
    .pipe(z.email("Enter a valid email address.")),
})

export type EditProfileFormValues = z.infer<typeof editProfileSchema>
