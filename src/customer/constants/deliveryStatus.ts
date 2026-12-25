import { colors } from "@/constants/colors";
import type { DeliveryStatusType, StatusLook } from "@/constants/deliveryStatus";

export const customerStatus: StatusLook = {
  CREATED: { label: "Waiting for payment", color: colors.warning },
  PENDING: { label: "Finding a rider", color: colors.warning },
  RIDER_ASSIGNED: { label: "Rider assigned", color: colors.primary },
  ACCEPTED: { label: "Rider assigned", color: colors.primary },
  PICKED_UP: { label: "Picked up", color: colors.primary },
  IN_TRANSIT: { label: "On the way", color: colors.primary },
  OUT_FOR_DELIVERY: { label: "Almost there", color: colors.primary },
  DELIVERED: { label: "Delivered", color: colors.success },
  CANCELLED: { label: "Cancelled", color: colors.error },
  FAILED: { label: "Not delivered", color: colors.error },
  RETURNED: { label: "Returned", color: colors.error },
  RESCHEDULED: { label: "Rescheduled", color: colors.warning },
};

/** Free to cancel, because the rider doesn't have the parcel yet. */
export const canCancel = (status: DeliveryStatusType) =>
  ["CREATED", "PENDING", "RIDER_ASSIGNED", "ACCEPTED"].includes(status);
