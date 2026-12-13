import { useMutation } from "@tanstack/react-query"
import { setAuthFromResponse } from "@/lib/auth"
import {
  completeSignUp,
  requestPasswordReset,
  resetPassword,
  signInWithEmail,
  signInWithGoogle,
  signUpWithEmail,
  type GoogleCredentialResponse,
  type SignInPayload,
} from "../api"

export function useAuthMutations() {
  const signInMutation = useMutation({
    mutationFn: async (payload: SignInPayload) => {
      const response = await signInWithEmail(payload)
      setAuthFromResponse(response.data.data)
      return response
    },
    meta: { suppressGlobalErrorToast: true },
  })
  const signUpMutation = useMutation({
    mutationFn: signUpWithEmail,
    meta: { suppressGlobalErrorToast: true },
  })
  const googleSignInMutation = useMutation({
    mutationFn: async (response: GoogleCredentialResponse) => {
      const backendResponse = await signInWithGoogle(response)
      setAuthFromResponse(backendResponse.data.data)
      return backendResponse
    },
    meta: { suppressGlobalErrorToast: true },
  })
  const completeSignUpMutation = useMutation({
    mutationFn: completeSignUp,
    meta: { suppressGlobalErrorToast: true },
  })
  const passwordResetMutation = useMutation({
    mutationFn: requestPasswordReset,
    meta: { suppressGlobalErrorToast: true },
  })
  const resetPasswordMutation = useMutation({
    mutationFn: resetPassword,
    meta: { suppressGlobalErrorToast: true },
  })

  return {
    signIn: signInMutation.mutateAsync,
    isSigningIn: signInMutation.isPending,
    signUp: signUpMutation.mutateAsync,
    isSigningUp: signUpMutation.isPending,
    signInWithGoogle: googleSignInMutation.mutateAsync,
    isGoogleSigningIn: googleSignInMutation.isPending,
    completeSignUp: completeSignUpMutation.mutateAsync,
    isCompletingSignUp: completeSignUpMutation.isPending,
    requestPasswordReset: passwordResetMutation.mutateAsync,
    isRequestingPasswordReset: passwordResetMutation.isPending,
    resetPassword: resetPasswordMutation.mutateAsync,
    isResettingPassword: resetPasswordMutation.isPending,
  }
}
