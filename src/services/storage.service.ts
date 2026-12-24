import * as SecureStore from "expo-secure-store";

/** Sign-in tokens, in the phone's own safe storage. */
export const secureStorage = {
  set: (key: string, value: string) => SecureStore.setItemAsync(key, value),
  get: (key: string) => SecureStore.getItemAsync(key),
  remove: (key: string) => SecureStore.deleteItemAsync(key),
};

export const STORAGE_KEYS = {
  ACCESS_TOKEN: "movana_customer_access_token",
  REFRESH_TOKEN: "movana_customer_refresh_token",
} as const;
