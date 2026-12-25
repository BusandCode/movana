import { deliveriesApi } from "@/rider/api/endpoints/deliveries.api";
import { useDeliveryStore } from "@/rider/store/deliveryStore";

export async function refreshActive(): Promise<void> {
  const { data } = await deliveriesApi.getActive();
  useDeliveryStore.getState().setActiveDeliveries(data.data);
}

export async function refreshOffers(): Promise<void> {
  const { data } = await deliveriesApi.getAvailableOffers();
  useDeliveryStore.getState().setAvailableOffers(data.data);
}
