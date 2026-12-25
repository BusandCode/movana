import { apiClient } from "@/api/client";
import type { ApiResponse } from "@/api/types/common.types";
import type { RawCustomer } from "@/customer/api/endpoints/customers.api";
import type { RawRider } from "@/rider/api/endpoints/riders.api";
import type { VehicleType } from "@/rider/types/rider";
import type { SessionTokens } from "@/services/session.service";

export interface RegistrationPayload {
  name: string;
  email: string;
  phone: string;
  password: string;
}

export interface RiderRegistrationPayload extends RegistrationPayload {
  vehicleType: VehicleType;
}

export interface AuthResponse extends SessionTokens {
  /** Both are null for accounts that don't use this app, such as a business. */
  user: { id: string; role: string; customer: RawCustomer | null; rider: RawRider | null };
}

export const authApi = {
  login: (payload: { phoneOrEmail: string; password: string }) =>
    apiClient.post<ApiResponse<AuthResponse>>("/auth/login", payload),

  registerCustomer: (payload: RegistrationPayload) =>
    apiClient.post<ApiResponse<AuthResponse>>("/auth/register/customer", payload),

  registerRider: (payload: RiderRegistrationPayload) =>
    apiClient.post<ApiResponse<AuthResponse>>("/auth/register", payload),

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
