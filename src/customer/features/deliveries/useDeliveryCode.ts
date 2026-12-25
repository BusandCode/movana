import { useCallback, useEffect, useState } from "react";
import { deliveriesApi } from "@/customer/api/endpoints/deliveries.api";
import { errorMessage } from "@/api/errors";

/** The code for handing the parcel over. */
export function useDeliveryCode(id: string) {
  const [code, setCode] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setError(null);
    try {
      const { data } = await deliveriesApi.getCode(id);
      setCode(data.data.code);
    } catch (loadError) {
      setError(errorMessage(loadError));
    }
  }, [id]);

  useEffect(() => {
    reload();
  }, [reload]);

  return { code, error, reload };
}
