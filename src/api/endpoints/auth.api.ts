import { apiClient } from "@/api/client";
import type { RawCustomer } from "@/api/endpoints/customers.api";
import type { ApiResponse } from "@/api/types/common.types";
import type { SessionTokens } from "@/services/session.service";

export interface RegistrationPayload {
  name: string;
  email: string;
  phone: string;
  password: string;
}

export interface AuthResponse extends SessionTokens {
  /** Null for rider and business accounts. */
  user: { id: string; role: string; customer: RawCustomer | null };
}

export const authApi = {
  login: (payload: { phoneOrEmail: string; password: string }) =>
    apiClient.post<ApiResponse<AuthResponse>>("/auth/login", payload),

  register: (payload: RegistrationPayload) =>
    apiClient.post<ApiResponse<AuthResponse>>("/auth/register/customer", payload),

  sendEmailCode: () => apiClient.post<ApiResponse<null>>("/auth/verify-email/request"),

  verifyEmail: (code: string) =>
    apiClient.post<ApiResponse<{ verified: boolean }>>("/auth/verify-email", { code }),

  requestPasswordReset: (phoneOrEmail: string) =>
    apiClient.post<ApiResponse<null>>("/auth/password-reset/request", { phoneOrEmail }),

  resetPassword: (payload: { phoneOrEmail: string; code: string; newPassword: string }) =>
    apiClient.post<ApiResponse<null>>("/auth/password-reset/confirm", payload),

  logout: (expoPushToken: string | null) =>
    apiClient.post<ApiResponse<null>>("/auth/logout", expoPushToken ? { expoPushToken } : {}),
};
