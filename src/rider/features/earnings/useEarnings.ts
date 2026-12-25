import { useCallback, useState } from "react";
import { useFocusEffect } from "expo-router";
import { ridersApi } from "@/rider/api/endpoints/riders.api";
import { errorMessage } from "@/api/errors";
import type { RiderEarningsSummary } from "@/rider/types/rider";

/** Loads again each time the screen is opened, so a finished delivery shows up. */
export function useEarnings() {
  const [summary, setSummary] = useState<RiderEarningsSummary | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      const { data } = await ridersApi.getEarnings();
      setSummary(data.data);
    } catch (loadError) {
      setError(errorMessage(loadError));
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  return { summary, error, reload: load };
}
