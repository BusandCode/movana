import { useCallback, useEffect, useState } from "react";
import { deliveriesApi } from "@/rider/api/endpoints/deliveries.api";
import { toApiError } from "@/api/errors";
import { useDeliveryStore } from "@/rider/store/deliveryStore";
import type { Delivery } from "@/rider/types/delivery";

/** One delivery. Shows what the phone already knows while the latest loads. */
export function useDelivery(id: string) {
  const known = useDeliveryStore((s) => s.activeDeliveries.find((d) => d.id === id));
  const [loaded, setLoaded] = useState<Delivery | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      const { data } = await deliveriesApi.getById(id);
      setLoaded(data.data);
    } catch (loadError) {
      const { status, message } = toApiError(loadError);
      // The customer cancelled, so there is nothing left to show.
      if (status === 404) setLoaded(null);
      setError(
        status === 404 ? "This delivery isn't yours any more. It may have been cancelled." : message,
      );
    }
  }, [id]);

  // Also when it leaves the active list, because then it was finished or cancelled.
  const isKnown = known !== undefined;
  useEffect(() => {
    load();
  }, [load, isKnown]);

  return { delivery: known ?? loaded, setDelivery: setLoaded, error, reload: load };
}
