export type DeliveryStatusType =
  | "CREATED"
  | "PENDING"
  | "RIDER_ASSIGNED"
  | "ACCEPTED"
  | "PICKED_UP"
  | "IN_TRANSIT"
  | "OUT_FOR_DELIVERY"
  | "DELIVERED"
  | "CANCELLED"
  | "FAILED"
  | "RETURNED"
  | "RESCHEDULED";

export const deliveryStatusLabel: Record<DeliveryStatusType, string> = {
  CREATED: "Waiting for payment",
  PENDING: "Finding a rider",
  RIDER_ASSIGNED: "Rider assigned",
  ACCEPTED: "Rider assigned",
  PICKED_UP: "Picked up",
  IN_TRANSIT: "On the way",
  OUT_FOR_DELIVERY: "Almost there",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
  FAILED: "Not delivered",
  RETURNED: "Returned",
  RESCHEDULED: "Rescheduled",
};

/** The steps shown to the customer, in order. */
export const ACTIVE_STATUS_ORDER: DeliveryStatusType[] = [
  "PENDING",
  "RIDER_ASSIGNED",
  "PICKED_UP",
  "IN_TRANSIT",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
];

const SAME_STEP: Partial<Record<DeliveryStatusType, DeliveryStatusType>> = {
  ACCEPTED: "RIDER_ASSIGNED",
};

/** -1 for a delivery that was stopped or isn't paid for yet. */
export const stepIndex = (status: DeliveryStatusType) =>
  ACTIVE_STATUS_ORDER.indexOf(SAME_STEP[status] ?? status);

/** How far along a delivery is, from 0 to 1. */
export const stepProgress = (status: DeliveryStatusType) =>
  Math.max(stepIndex(status), 0) / (ACTIVE_STATUS_ORDER.length - 1);

export const isFinished = (status: DeliveryStatusType) =>
  ["DELIVERED", "CANCELLED", "FAILED", "RETURNED"].includes(status);

/** Free to cancel, because the rider doesn't have the parcel yet. */
export const canCancel = (status: DeliveryStatusType) =>
  ["CREATED", "PENDING", "RIDER_ASSIGNED", "ACCEPTED"].includes(status);
