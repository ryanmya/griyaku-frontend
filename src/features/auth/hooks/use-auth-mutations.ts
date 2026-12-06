import { useMutation } from "@tanstack/react-query"
import { completeSignUp, signInWithEmail, signInWithGoogle, signUpWithEmail } from "../api"

export function useAuthMutations() {
  const signInMutation = useMutation({
    mutationFn: signInWithEmail,
    meta: { suppressGlobalErrorToast: true },
  })
  const signUpMutation = useMutation({
    mutationFn: signUpWithEmail,
    meta: { suppressGlobalErrorToast: true },
  })
  const googleSignInMutation = useMutation({
    mutationFn: signInWithGoogle,
    meta: { suppressGlobalErrorToast: true },
  })
  const completeSignUpMutation = useMutation({
    mutationFn: completeSignUp,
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
  }
}
