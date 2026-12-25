import { useState } from "react";
import { deliveriesApi } from "@/rider/api/endpoints/deliveries.api";
import { toApiError } from "@/api/errors";
import type { ProofOfDeliveryPayload } from "@/rider/api/types/delivery.types";
import type { DeliveryStatusType } from "@/constants/deliveryStatus";
import { useDeliveryStore } from "@/rider/store/deliveryStore";
import type { Delivery } from "@/rider/types/delivery";

/** What a rider can do with a delivery. Each one updates the lists, or throws an error to show. */
export function useDeliveryActions() {
  const applyDelivery = useDeliveryStore((s) => s.applyDelivery);
  const removeOffer = useDeliveryStore((s) => s.removeOffer);
  const [isBusy, setIsBusy] = useState(false);

  const run = async <T>(work: () => Promise<T>): Promise<T> => {
    setIsBusy(true);
    try {
      return await work();
    } finally {
      setIsBusy(false);
    }
  };

  const change = (request: () => Promise<{ data: { data: Delivery } }>) =>
    run(async () => {
      const { data } = await request();
      applyDelivery(data.data);
      return data.data;
    });

  /** Takes an offer off the list once it is answered, or when someone else already has it. */
  const answer = async <T>(deliveryId: string, work: () => Promise<T>): Promise<T> => {
    try {
      const result = await work();
      removeOffer(deliveryId);
      return result;
    } catch (error) {
      const { status } = toApiError(error);
      if (status === 404 || status === 409) removeOffer(deliveryId);
      throw error;
    }
  };

  return {
    isBusy,
    accept: (id: string) => answer(id, () => change(() => deliveriesApi.accept(id))),
    reject: (id: string) => answer(id, () => run(() => deliveriesApi.reject(id))),
    updateStatus: (id: string, status: DeliveryStatusType) =>
      change(() => deliveriesApi.updateStatus(id, status)),
    complete: (proof: ProofOfDeliveryPayload) => change(() => deliveriesApi.complete(proof)),
  };
}
