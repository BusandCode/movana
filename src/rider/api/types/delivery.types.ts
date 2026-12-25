import type { Coordinates } from "@/types/delivery";
import type { Delivery } from "@/rider/types/delivery";

export interface DeliveryRequestOffer extends Delivery {
  /** From the rider's last known position. Null when that isn't known. */
  pickupDistanceKm?: number | null;
}

export interface HistoryFilter {
  /** Part of a tracking number, a name or an address. */
  search?: string;
  outcome?: "delivered" | "cancelled";
}

export interface ProofOfDeliveryPayload {
  deliveryId: string;
  otpCode: string;
  photoUri: string;
  recipientName?: string;
  coordinates?: Coordinates;
}
