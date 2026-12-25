import { useEffect } from "react";
import { router } from "expo-router";
import { errorMessage } from "@/api/errors";
import { notificationService } from "@/services/notification.service";
import { connectLiveUpdates } from "@/services/socket.service";
import { useLiveStore } from "@/customer/store/liveStore";
import { useNotificationStore } from "@/store/notificationStore";
import { useRequestStore } from "@/customer/store/requestStore";

/** For work the customer didn't ask for: note the problem, don't interrupt them. */
const inBackground = (work: Promise<unknown>) => {
  work.catch((error: unknown) => console.warn(errorMessage(error)));
};

/** Runs while a customer is signed in: live updates and alerts. Shows nothing. */
export function CustomerSession() {
  useEffect(() => {
    const { refreshUnread, setUnread } = useNotificationStore.getState();
    const { deliveriesChanged, riderMoved, reset } = useLiveStore.getState();
    inBackground(notificationService.register());
    inBackground(refreshUnread());

    const disconnect = connectLiveUpdates({
      ready: deliveriesChanged,
      "delivery:update": deliveriesChanged,
      "delivery:location": ({ deliveryId, coordinates }) => riderMoved(deliveryId, coordinates),
      "notification:new": () => inBackground(refreshUnread()),
    });
    return () => {
      disconnect();
      reset();
      useRequestStore.getState().clear();
      setUnread(0);
    };
  }, []);

  // Tapping an alert opens its delivery.
  useEffect(
    () =>
      notificationService.onOpened(({ deliveryId }) => {
        if (typeof deliveryId === "string") router.push(`/customer/delivery/${deliveryId}`);
      }),
    [],
  );

  return null;
}
