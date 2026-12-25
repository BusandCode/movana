import { useCallback, useEffect, useState } from "react";
import { deliveriesApi } from "@/customer/api/endpoints/deliveries.api";
import { errorMessage } from "@/api/errors";
import { useLiveStore } from "@/customer/store/liveStore";
import type { Delivery } from "@/customer/types/delivery";

/** One delivery, kept up to date while it is on screen. */
export function useDelivery(id: string) {
  const revision = useLiveStore((s) => s.revision);
  const livePosition = useLiveStore((s) => s.positions[id]);
  const [delivery, setDelivery] = useState<Delivery | null>(null);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    try {
      const { data } = await deliveriesApi.getById(id);
      setDelivery(data.data);
      setError(null);
    } catch (loadError) {
      setError(errorMessage(loadError));
    }
  }, [id]);

  useEffect(() => {
    reload();
  }, [reload, revision]);

  const riderPosition = livePosition ?? delivery?.rider?.position ?? undefined;
  return { delivery, setDelivery, riderPosition, error, reload };
}
