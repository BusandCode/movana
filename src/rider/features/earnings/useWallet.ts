import { useCallback, useState } from "react";
import { useFocusEffect } from "expo-router";
import { errorMessage } from "@/api/errors";
import { useWalletStore } from "@/rider/store/walletStore";

/** Loads again each time the screen is opened. */
export function useWallet() {
  const wallet = useWalletStore((s) => s.wallet);
  const refresh = useWalletStore((s) => s.refresh);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    try {
      await refresh();
      setError(null);
    } catch (loadError) {
      setError(errorMessage(loadError));
    }
  }, [refresh]);

  useFocusEffect(
    useCallback(() => {
      reload();
    }, [reload]),
  );

  return { wallet, error, reload };
}
