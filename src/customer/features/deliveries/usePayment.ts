import { useCallback, useEffect, useRef, useState } from "react";
import { AppState, Platform } from "react-native";
import * as Haptics from "expo-haptics";
import * as WebBrowser from "expo-web-browser";
import { deliveriesApi } from "@/customer/api/endpoints/deliveries.api";
import { errorMessage } from "@/api/errors";
import { useLiveStore } from "@/customer/store/liveStore";
import type { Delivery } from "@/customer/types/delivery";

const CHECK_EVERY_MS = 5000;

/**
 * Paying for a delivery on Paystack's own page. The app never sees the card, and never decides
 * that something is paid: it asks the server, which asks Paystack.
 */
export function usePayment(delivery: Delivery | null, onChecked: (delivery: Delivery) => void) {
  const [isOpening, setIsOpening] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasStarted, setHasStarted] = useState(false);
  const isAsking = useRef(false);
  const isPageOpen = useRef(false);
  const id = delivery?.id;
  const isWaiting = delivery?.status === "CREATED";

  const check = useCallback(async () => {
    if (!id || isAsking.current) return;
    isAsking.current = true;
    try {
      const { data } = await deliveriesApi.checkPayment(id);
      onChecked(data.data);
      if (data.data.payment?.isPaid) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        useLiveStore.getState().deliveriesChanged();
        // Android has no way to close the payment page from here.
        if (Platform.OS === "ios" && isPageOpen.current) await WebBrowser.dismissBrowser();
      }
    } catch (checkError) {
      console.warn(errorMessage(checkError)); // asked again in a moment
    } finally {
      isAsking.current = false;
    }
  }, [id, onChecked]);

  // Once when the page opens, in case it was paid while the app was closed.
  useEffect(() => {
    if (isWaiting) check();
  }, [isWaiting, check]);

  useEffect(() => {
    if (!isWaiting || !hasStarted) return;
    const timer = setInterval(check, CHECK_EVERY_MS);
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") check();
    });
    return () => {
      clearInterval(timer);
      subscription.remove();
    };
  }, [isWaiting, hasStarted, check]);

  const pay = useCallback(async () => {
    if (!id) return;
    setIsOpening(true);
    setError(null);
    try {
      const { data } = await deliveriesApi.pay(id);
      setHasStarted(true);
      setIsOpening(false);
      isPageOpen.current = true;
      await WebBrowser.openBrowserAsync(data.data.url);
      isPageOpen.current = false;
      await check();
    } catch (payError) {
      setError(errorMessage(payError));
      await check(); // it may turn out to be paid already
    } finally {
      isPageOpen.current = false;
      setIsOpening(false);
    }
  }, [id, check]);

  return { pay, isOpening, error };
}
