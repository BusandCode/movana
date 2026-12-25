import { useEffect } from "react";
import NetInfo from "@react-native-community/netinfo";
import { router } from "expo-router";
import { ridersApi } from "@/rider/api/endpoints/riders.api";
import { errorMessage } from "@/api/errors";
import { refreshActive, refreshOffers } from "@/rider/features/deliveries/deliveryData";
import { locationQueue } from "@/rider/services/location-queue";
import { locationService } from "@/rider/services/location.service";
import { notificationService } from "@/services/notification.service";
import { connectLiveUpdates } from "@/services/socket.service";
import { useAuthStore } from "@/store/authStore";
import { useDeliveryStore } from "@/rider/store/deliveryStore";
import { useEarningsSettings } from "@/rider/store/earningsSettingsStore";
import { useNotificationStore } from "@/store/notificationStore";
import { useWalletStore } from "@/rider/store/walletStore";

/** For work the rider didn't ask for: note the problem, don't interrupt them. */
const inBackground = (work: Promise<unknown>) => {
  work.catch((error: unknown) => console.warn(errorMessage(error)));
};

/** Alerts can be about an approval or a withdrawal, so those are loaded again too. */
const refreshAccount = async () => {
  await Promise.all([
    useNotificationStore.getState().refreshUnread(),
    ridersApi.getProfile().then(useAuthStore.getState().setRider),
    useWalletStore.getState().refresh(),
  ]);
};

/** Runs while a rider is signed in: live updates, alerts and location sharing. Shows nothing. */
export function RiderSession() {
  const isDelivering = useDeliveryStore((s) => s.activeDeliveries.length > 0);

  const riderId = useAuthStore((s) => s.rider?.id);

  useEffect(() => {
    if (riderId) inBackground(useEarningsSettings.getState().load(riderId));
  }, [riderId]);

  useEffect(() => {
    const { refreshUnread } = useNotificationStore.getState();
    inBackground(notificationService.register());
    inBackground(refreshUnread());

    const disconnect = connectLiveUpdates({
      ready: () => inBackground(Promise.all([refreshActive(), refreshOffers()])),
      "delivery:offer": (offer) => {
        useDeliveryStore.getState().addOffer(offer);
        inBackground(refreshOffers()); // fills in how far away it is
      },
      "delivery:update": () => inBackground(refreshActive()),
      "notification:new": () => inBackground(refreshAccount()),
    });
    const stopWatchingNetwork = NetInfo.addEventListener(({ isConnected }) => {
      if (isConnected) inBackground(locationQueue.flush());
    });

    return () => {
      disconnect();
      stopWatchingNetwork();
      inBackground(locationService.stopTracking());
      useDeliveryStore.getState().reset();
      useNotificationStore.getState().setUnread(0);
      useWalletStore.getState().reset();
    };
  }, []);

  useEffect(() => {
    inBackground(isDelivering ? locationService.startTracking() : locationService.stopTracking());
  }, [isDelivering]);

  // Tapping an alert opens its delivery.
  useEffect(
    () =>
      notificationService.onOpened(({ deliveryId }) => {
        if (typeof deliveryId === "string") router.push(`/rider/delivery/${deliveryId}`);
      }),
    [],
  );

  return null;
}
