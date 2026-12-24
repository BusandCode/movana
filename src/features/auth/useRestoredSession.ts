import { useCallback, useEffect, useState } from "react";
import { customersApi } from "@/api/endpoints/customers.api";
import { toApiError } from "@/api/errors";
import { sessionService } from "@/services/session.service";
import { useAuthStore } from "@/store/authStore";

/** Signs a returning customer back in when the app starts. Being offline doesn't sign anyone out. */
export function useRestoredSession() {
  const [isReady, setIsReady] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  const restore = useCallback(async () => {
    try {
      if (await sessionService.getToken()) {
        useAuthStore.getState().setCustomer(await customersApi.getProfile());
      }
      setProblem(null);
    } catch (error) {
      const { status, message } = toApiError(error);
      // 401: the sign-in has ended, so the sign-in screen is the right place.
      setProblem(status === 401 ? null : message);
    } finally {
      setIsReady(true);
    }
  }, []);

  useEffect(() => {
    restore();
  }, [restore]);

  return { isReady, problem, restore };
}
