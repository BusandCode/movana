import type { DeliveryStatusType } from "@/constants/deliveryStatus";

export interface Coordinates {
  latitude: number;
  longitude: number;
}

/** Somewhere a customer has picked: a pin, and how they describe it. */
export interface Place {
  address: string;
  coordinates: Coordinates;
}

export interface ContactPoint extends Place {
  name: string;
  phone: string;
}

export type DeliveryType = "STANDARD" | "EXPRESS";

export interface DeliveryRider {
  name: string;
  photoUrl: string | null;
  vehicleType: string | null;
  plateNumber: string | null;
  /** Only while the delivery is going on. */
  phone: string | null;
  position: Coordinates | null;
}

export interface Delivery {
  id: string;
  trackingId: string;
  status: DeliveryStatusType;
  pickup: ContactPoint;
  dropoff: ContactPoint;
  package: { description: string; quantity: number };
  deliveryType: DeliveryType;
  /** In naira. */
  fee: number;
  distanceKm: number;
  cancelledBy: "customer" | "rider" | null;
  rider: DeliveryRider | null;
  /** Only when one delivery is asked for. */
  proofOfDelivery?: { recipientName: string | null; photoUrl: string | null; capturedAt: string } | null;
  createdAt: string;
  updatedAt: string;
}
