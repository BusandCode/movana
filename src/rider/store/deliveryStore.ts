import { create } from "zustand";
import type { DeliveryRequestOffer } from "@/rider/api/types/delivery.types";
import { isFinished } from "@/constants/deliveryStatus";
import type { Delivery } from "@/rider/types/delivery";

interface DeliveryState {
  activeDeliveries: Delivery[];
  availableOffers: DeliveryRequestOffer[];
  /** Offers that just arrived and haven't been looked at, oldest first. */
  arrivingIds: string[];
  setActiveDeliveries: (deliveries: Delivery[]) => void;
  /** Puts a changed delivery in the active list, or takes it out once it is finished. */
  applyDelivery: (delivery: Delivery) => void;
  setAvailableOffers: (offers: DeliveryRequestOffer[]) => void;
  /** An offer that came in while the app is open. One the rider already has in their list isn't pointed out. */
  addOffer: (offer: DeliveryRequestOffer) => void;
  /** Leaves the offer in the list but stops pointing it out. */
  setAside: (deliveryId: string) => void;
  removeOffer: (deliveryId: string) => void;
  reset: () => void;
}

const without = <T extends { id: string }>(items: T[], id: string) =>
  items.filter((item) => item.id !== id);

export const useDeliveryStore = create<DeliveryState>((set) => ({
  activeDeliveries: [],
  availableOffers: [],
  arrivingIds: [],

  setActiveDeliveries: (activeDeliveries) => set({ activeDeliveries }),

  applyDelivery: (delivery) =>
    set(({ activeDeliveries }) => {
      if (isFinished(delivery.status)) {
        return { activeDeliveries: without(activeDeliveries, delivery.id) };
      }
      const known = activeDeliveries.some((d) => d.id === delivery.id);
      return {
        activeDeliveries: known
          ? activeDeliveries.map((d) => (d.id === delivery.id ? delivery : d))
          : [...activeDeliveries, delivery],
      };
    }),

  setAvailableOffers: (availableOffers) => set({ availableOffers }),

  addOffer: (offer) =>
    set(({ availableOffers, arrivingIds }) => {
      const isKnown = availableOffers.some(({ id }) => id === offer.id);
      return {
        availableOffers: [...without(availableOffers, offer.id), offer],
        arrivingIds: isKnown ? arrivingIds : [...arrivingIds, offer.id],
      };
    }),

  setAside: (deliveryId) =>
    set(({ arrivingIds }) => ({ arrivingIds: arrivingIds.filter((id) => id !== deliveryId) })),

  removeOffer: (deliveryId) =>
    set(({ availableOffers, arrivingIds }) => ({
      availableOffers: without(availableOffers, deliveryId),
      arrivingIds: arrivingIds.filter((id) => id !== deliveryId),
    })),

  reset: () => set({ activeDeliveries: [], availableOffers: [], arrivingIds: [] }),
}));
