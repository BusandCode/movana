import { useState } from "react";
import { authApi, type AuthResponse, type RegistrationPayload } from "@/api/endpoints/auth.api";
import { toCustomerProfile } from "@/api/endpoints/customers.api";
import { errorMessage } from "@/api/errors";
import { notificationService } from "@/services/notification.service";
import { sessionService } from "@/services/session.service";
import { useAuthStore } from "@/store/authStore";

async function startSession({ token, refreshToken, user }: AuthResponse): Promise<string | null> {
  if (!user.customer) {
    return "This account is for the Movana Rider app. Create a customer account with another email.";
  }
  await sessionService.save({ token, refreshToken });
  // The screens for signed-in customers appear once the customer is set.
  useAuthStore.getState().setCustomer(toCustomerProfile(user.customer));
  return null;
}

export function useAuth() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (request: () => Promise<{ data: { data: AuthResponse } }>) => {
    setIsSubmitting(true);
    setError(null);
    try {
      const { data } = await request();
      setError(await startSession(data.data));
    } catch (submitError) {
      setError(errorMessage(submitError));
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    isSubmitting,
    error,
    setError,
    login: (phoneOrEmail: string, password: string) =>
      submit(() => authApi.login({ phoneOrEmail, password })),
    register: (payload: RegistrationPayload) => submit(() => authApi.register(payload)),
  };
}

/** Signs out on this phone even without internet; the server is told when it can be reached. */
export async function logout(): Promise<void> {
  const pushToken = notificationService.takeToken();
  try {
    await authApi.logout(pushToken);
  } catch (error) {
    console.warn(`Signed out on this phone only: ${errorMessage(error)}`);
  }
  await sessionService.clear();
  useAuthStore.getState().signedOut();
}
