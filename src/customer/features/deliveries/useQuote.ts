import { useCallback, useEffect, useState } from "react";
import { deliveriesApi, type Quote } from "@/customer/api/endpoints/deliveries.api";
import { errorMessage } from "@/api/errors";
import type { Place } from "@/types/delivery";

/** The price between two places. Asked for again whenever either one changes. */
export function useQuote(pickup: Place | null, dropoff: Place | null) {
  const [quote, setQuote] = useState<Quote | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    setQuote(null);
    setError(null);
    if (!pickup || !dropoff) return;
    let isWanted = true;
    deliveriesApi
      .getQuote(pickup.coordinates, dropoff.coordinates)
      .then(({ data }) => isWanted && setQuote(data.data))
      .catch((quoteError: unknown) => isWanted && setError(errorMessage(quoteError)));
    return () => {
      isWanted = false;
    };
  }, [pickup, dropoff, attempt]);

  const reload = useCallback(() => setAttempt((count) => count + 1), []);
  return { quote, error, reload };
}
