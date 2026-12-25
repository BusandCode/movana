import { colors } from "@/constants/colors";
import type { DeliveryStatusType, StatusLook } from "@/constants/deliveryStatus";

export const riderStatus: StatusLook = {
  CREATED: { label: "Created", color: colors.textSecondary },
  PENDING: { label: "Pending", color: colors.textSecondary },
  RIDER_ASSIGNED: { label: "Rider Assigned", color: colors.primary },
  ACCEPTED: { label: "Accepted", color: colors.primary },
  PICKED_UP: { label: "Picked Up", color: colors.primary },
  IN_TRANSIT: { label: "In Transit", color: colors.primary },
  OUT_FOR_DELIVERY: { label: "Out for Delivery", color: colors.warning },
  DELIVERED: { label: "Delivered", color: colors.success },
  CANCELLED: { label: "Cancelled", color: colors.error },
  FAILED: { label: "Failed", color: colors.error },
  RETURNED: { label: "Returned", color: colors.error },
  RESCHEDULED: { label: "Rescheduled", color: colors.warning },
};

export const isOffer = (status: DeliveryStatusType) => status === "CREATED" || status === "PENDING";

/** The parcel is with the rider. */
export const isCarrying = (status: DeliveryStatusType) =>
  ["PICKED_UP", "IN_TRANSIT", "OUT_FOR_DELIVERY"].includes(status);

/** What the rider can do next. The server only accepts these steps. */
export const NEXT_STEP: Partial<
  Record<DeliveryStatusType, { status: DeliveryStatusType; label: string }>
> = {
  RIDER_ASSIGNED: { status: "PICKED_UP", label: "Mark as Picked Up" },
  ACCEPTED: { status: "PICKED_UP", label: "Mark as Picked Up" },
  PICKED_UP: { status: "IN_TRANSIT", label: "Start Transit" },
  IN_TRANSIT: { status: "OUT_FOR_DELIVERY", label: "Out for Delivery" },
  OUT_FOR_DELIVERY: { status: "DELIVERED", label: "Confirm Delivery" },
};
