import { useState } from "react";
import {
  authApi,
  type AuthResponse,
  type RegistrationPayload,
  type RiderRegistrationPayload,
} from "@/api/endpoints/auth.api";
import { errorMessage } from "@/api/errors";
import { toCustomerProfile } from "@/customer/api/endpoints/customers.api";
import { toRiderProfile } from "@/rider/api/endpoints/riders.api";
import { forgetLocation, goOffline } from "@/rider/features/session/leaveRiderSide";
import { notificationService } from "@/services/notification.service";
import { sessionService } from "@/services/session.service";
import { useAuthStore } from "@/store/authStore";

/** Opens the side of the app the account belongs to, or says why it can't. */
async function startSession({ user, ...tokens }: AuthResponse): Promise<string | null> {
  const { signedIn } = useAuthStore.getState();
  if (!user.rider && !user.customer) return "This account can't be used in the app.";

  await forgetLocation(); // the last sign-in may have ended by itself
  if (user.rider) {
    await sessionService.start("rider", tokens);
    signedIn({ rider: toRiderProfile(user.rider) });
  } else if (user.customer) {
    await sessionService.start("customer", tokens);
    signedIn({ customer: toCustomerProfile(user.customer) });
  }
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
    registerCustomer: (payload: RegistrationPayload) => submit(() => authApi.registerCustomer(payload)),
    registerRider: (payload: RiderRegistrationPayload) => submit(() => authApi.registerRider(payload)),
  };
}

/** Signs out on this phone even without internet; the server is told when it can be reached. */
export async function logout(): Promise<void> {
  const pushToken = notificationService.takeToken();
  const { rider, signedOut } = useAuthStore.getState();
  try {
    if (rider) await goOffline(rider);
    await authApi.logout(pushToken);
  } catch (error) {
    console.warn(`Signed out on this phone only: ${errorMessage(error)}`);
  }
  if (rider) await forgetLocation();
  await sessionService.clear();
  signedOut();
}
