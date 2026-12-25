import { useCallback, useEffect, useState } from "react";
import { deliveriesApi } from "@/customer/api/endpoints/deliveries.api";
import { errorMessage } from "@/api/errors";
import { useLiveStore } from "@/customer/store/liveStore";
import type { Delivery } from "@/customer/types/delivery";

const RECENT = 3;

/** What the home screen shows: everything going on, and the last few that finished. */
export function useHomeDeliveries() {
  const revision = useLiveStore((s) => s.revision);
  const [deliveries, setDeliveries] = useState<{ active: Delivery[]; recent: Delivery[] } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    try {
      const [active, recent] = await Promise.all([
        deliveriesApi.getPage(1, { state: "active" }),
        deliveriesApi.getPage(1, { state: "past" }, RECENT),
      ]);
      setDeliveries({ active: active.data.data, recent: recent.data.data });
      setError(null);
    } catch (loadError) {
      setError(errorMessage(loadError));
    }
  }, []);

  useEffect(() => {
    reload();
  }, [reload, revision]);

  return { deliveries, error, reload };
}
