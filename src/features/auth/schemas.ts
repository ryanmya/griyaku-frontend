import { z } from "zod"

export type AuthMode = "login" | "signup"

export const createAuthFormSchema = (mode: AuthMode) =>
  z
    .object({
      email: z
        .string()
        .trim()
        .min(1, "Email is required")
        .pipe(z.email("Enter a valid email address")),
      password: z.string().optional(),
    })
    .superRefine((values, context) => {
      if (mode === "login" && !values.password) {
        context.addIssue({
          code: "custom",
          message: "Password is required",
          path: ["password"],
        })
      }
    })

export type AuthFormValues = z.infer<ReturnType<typeof createAuthFormSchema>>

export const completeSignUpSchema = z.object({
  name: z.string().trim().min(1, "Name is required"),
  password: z.string().min(1, "Password is required"),
})

export type CompleteSignUpFormValues = z.infer<typeof completeSignUpSchema>

export const forgotPasswordSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Email is required")
    .pipe(z.email("Enter a valid email address")),
})

export type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>

export const resetPasswordSchema = z
  .object({
    password: z.string().min(6, "New password is required"),
    confirmPassword: z.string().min(6, "Please re-type your new password"),
  })
  .superRefine(({ password, confirmPassword }, context) => {
    if (confirmPassword && password !== confirmPassword) {
      context.addIssue({
        code: "custom",
        message: "Passwords do not match",
        path: ["confirmPassword"],
      })
    }
  })

export type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>
