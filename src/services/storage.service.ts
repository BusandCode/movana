import * as SecureStore from "expo-secure-store";
import AsyncStorage from "@react-native-async-storage/async-storage";

// Sign-in tokens. Readable after the first unlock, so location can still be
// sent while the phone is locked in a rider's pocket.
const options = { keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK };

export const secureStorage = {
  set: (key: string, value: string) => SecureStore.setItemAsync(key, value, options),
  get: (key: string) => SecureStore.getItemAsync(key, options),
  remove: (key: string) => SecureStore.deleteItemAsync(key, options),
};

// Ordinary data that has to survive the app closing.
export const localStorage = {
  set: (key: string, value: unknown) => AsyncStorage.setItem(key, JSON.stringify(value)),
  get: async <T>(key: string): Promise<T | null> => {
    const raw = await AsyncStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  },
  remove: (key: string) => AsyncStorage.removeItem(key),
};

export const STORAGE_KEYS = {
  ACCESS_TOKEN: "movana_access_token",
  REFRESH_TOKEN: "movana_refresh_token",
  /** Whether a customer or a rider is signed in. */
  ROLE: "movana_role",
  LOCATION_QUEUE: "movana_location_queue",
  /** One per rider, because a phone can be shared. */
  EARNINGS_SETTINGS: "movana_earnings_settings",
} as const;
