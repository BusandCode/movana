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

/** How each status is shown. Customers and riders each have their own words. */
export type StatusLook = Record<DeliveryStatusType, { label: string; color: string }>;

/** The steps of a delivery, in order. ACCEPTED means the same as RIDER_ASSIGNED here. */
export const ACTIVE_STATUS_ORDER: DeliveryStatusType[] = [
  "PENDING",
  "RIDER_ASSIGNED",
  "PICKED_UP",
  "IN_TRANSIT",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
];

/** -1 for a delivery that was stopped or isn't paid for yet. */
export const stepIndex = (status: DeliveryStatusType) =>
  ACTIVE_STATUS_ORDER.indexOf(status === "ACCEPTED" ? "RIDER_ASSIGNED" : status);

/** How far along a delivery is, from 0 to 1. */
export const stepProgress = (status: DeliveryStatusType) =>
  Math.max(stepIndex(status), 0) / (ACTIVE_STATUS_ORDER.length - 1);

export const isFinished = (status: DeliveryStatusType) =>
  ["DELIVERED", "CANCELLED", "FAILED", "RETURNED"].includes(status);
