import { useState } from "react";
import { Alert } from "react-native";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import { deliveriesApi } from "@/customer/api/endpoints/deliveries.api";
import { errorMessage } from "@/api/errors";
import { useLiveStore } from "@/customer/store/liveStore";
import type { Delivery } from "@/customer/types/delivery";
import { formatCurrency } from "@/utils/formatters";
import { newRequestKey } from "@/utils/requestKey";

/** Asks for the same delivery once more, after the rider gave it up, nobody took it or it wasn't paid for. */
export function useSendAgain(delivery: Delivery | null) {
  // One key for as long as the page is open, so trying again can't make two.
  const [requestKey] = useState(newRequestKey);
  const [isSending, setIsSending] = useState(false);

  const attempt = async (work: () => Promise<void>) => {
    setIsSending(true);
    try {
      await work();
    } catch (error) {
      Alert.alert("Couldn't send the request", errorMessage(error));
    } finally {
      setIsSending(false);
    }
  };

  const request = async (from: Delivery, fee: number) => {
    const { pickup, dropoff, package: parcel, deliveryType } = from;
    const { data } = await deliveriesApi.request({
      requestKey,
      pickup,
      dropoff,
      description: parcel.description,
      quantity: parcel.quantity,
      deliveryType,
      fee,
    });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    useLiveStore.getState().deliveriesChanged();
    router.replace(`/customer/delivery/${data.data.id}?pay=now`);
  };

  const sendAgain = () =>
    attempt(async () => {
      if (!delivery) return;
      const { data } = await deliveriesApi.getQuote(
        delivery.pickup.coordinates,
        delivery.dropoff.coordinates,
      );
      const fee = data.data.fees[delivery.deliveryType];
      if (fee === delivery.fee) return request(delivery, fee);
      Alert.alert("The price has changed", `This delivery now costs ${formatCurrency(fee)}.`, [
        { text: "Not now", style: "cancel" },
        { text: "Continue to Pay", onPress: () => attempt(() => request(delivery, fee)) },
      ]);
    });

  return { sendAgain, isSending };
}
