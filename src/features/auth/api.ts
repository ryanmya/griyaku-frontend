import { apiClient } from "@/lib/api-client";
import type { AuthApiData, AuthUser } from "@/lib/auth";
import type { CompleteSignUpFormValues } from "./schemas";
import type { AxiosResponse } from "axios";

export type AuthApiResponse = {
  message: string;
  data: AuthApiData;
};

export type AuthCredentialResponse = {
  message: string;
  data: AuthUser | { user: AuthUser };
};

export type CompleteSignUpResponse = {
  message: string;
};

export type VerifyEmailChangeResponse = {
  message: string;
};

let refreshRequest: Promise<AxiosResponse<AuthApiResponse>> | null = null;

export type GoogleCredentialResponse = {
  credential: string;
  clientId?: string;
  select_by?: string;
};

export type SignInPayload = {
  email: string;
  password: string;
  role: "TENANT" | "USER";
};

export type SignUpPayload = {
  email: string;
  role: "TENANT" | "USER";
};

export type ForgotPasswordPayload = {
  email: string;
  role: "TENANT" | "USER";
};

export type ForgotPasswordResponse = {
  message: string;
};

export type ResetPasswordPayload = {
  token: string;
  password: string;
};

export type ResetPasswordResponse = {
  message: string;
};

export type ChangePasswordPayload = {
  password: string;
};

export type ChangePasswordResponse = {
  message: string;
};

export type CompleteSignUpPayload = CompleteSignUpFormValues & {
  token: string;
};

export async function signInWithEmail(payload: SignInPayload) {
  return apiClient.post<AuthApiResponse>("/api/auth/sign-in", payload);
}

export async function signUpWithEmail(payload: SignUpPayload) {
  return apiClient.post("/api/auth/sign-up", payload);
}

export async function requestPasswordReset(payload: ForgotPasswordPayload) {
  return apiClient.post<ForgotPasswordResponse>("/api/auth/forgot-password", payload);
}

export async function resetPassword(payload: ResetPasswordPayload) {
  return apiClient.post<ResetPasswordResponse>("/api/auth/reset-password", payload);
}

export async function changePassword(payload: ChangePasswordPayload) {
  return apiClient.post<ChangePasswordResponse>("/api/auth/change-password", payload);
}

export async function signInWithGoogle(response: GoogleCredentialResponse) {
  return apiClient.post<AuthApiResponse>("/api/auth/google", response, { baseURL: "" });
}

export function refreshAuth() {
  if (!refreshRequest) {
    refreshRequest = apiClient
      .post<AuthApiResponse>("/api/auth/refresh")
      .finally(() => {
        refreshRequest = null;
      });
  }

  return refreshRequest;
}

export async function getAuthCredential() {
  return apiClient.get<AuthCredentialResponse>("/api/auth/credential");
}

export async function signOut() {
  return apiClient.post("/api/auth/sign-out");
}

export async function completeSignUp(payload: CompleteSignUpPayload) {
  return apiClient.post<CompleteSignUpResponse>("/api/auth/sign-up/complete", payload);
}

export async function verifyEmailChange(token: string) {
  return apiClient.get<VerifyEmailChangeResponse>("/api/email-change/verify", {
    params: { token },
  });
}
