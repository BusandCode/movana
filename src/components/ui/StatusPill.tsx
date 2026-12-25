import { Badge } from "@/components/ui/Badge";
import type { DeliveryStatusType, StatusLook } from "@/constants/deliveryStatus";

export function StatusPill({ status, look }: { status: DeliveryStatusType; look: StatusLook }) {
  return <Badge {...look[status]} />;
}
