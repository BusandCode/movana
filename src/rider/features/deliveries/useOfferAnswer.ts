import { useState } from "react";
import { Alert } from "react-native";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import { errorMessage } from "@/api/errors";
import { useDeliveryActions } from "@/rider/features/deliveries/useDeliveryActions";

/** Accept and reject for an offer card. Problems are shown to the rider. */
export function useOfferAnswer(deliveryId: string) {
  const { accept, reject, isBusy } = useDeliveryActions();
  const [answer, setAnswer] = useState<"accept" | "reject" | null>(null);

  const run = async (kind: "accept" | "reject", work: () => Promise<void>) => {
    if (isBusy) return false;
    setAnswer(kind);
    try {
      await work();
      return true;
    } catch (error) {
      Alert.alert(`Couldn't ${kind}`, errorMessage(error));
      return false;
    } finally {
      setAnswer(null);
    }
  };

  return {
    answer,
    accept: () =>
      run("accept", async () => {
        const delivery = await accept(deliveryId);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        router.push(`/rider/delivery/${delivery.id}`);
      }),
    reject: () => run("reject", () => reject(deliveryId).then(() => undefined)),
  };
}
