import Constants from "expo-constants";

const BACKEND_PORT = 4000;

/**
 * Builds use EXPO_PUBLIC_API_URL. In development without it, the app talks to
 * the computer that is serving it (Expo's hostUri), whatever network that is on.
 */
function resolveApiBaseUrl(): string {
  const configured = process.env.EXPO_PUBLIC_API_URL?.trim().replace(/\/+$/, "");
  if (configured) return configured;
  const host = Constants.expoConfig?.hostUri?.split(":")[0] ?? "localhost";
  return `http://${host}:${BACKEND_PORT}`;
}

export const config = {
  apiBaseUrl: resolveApiBaseUrl(),
  // The help screen only shows the ones that are set.
  support: {
    email: process.env.EXPO_PUBLIC_SUPPORT_EMAIL?.trim() ?? "",
    phone: process.env.EXPO_PUBLIC_SUPPORT_PHONE?.trim() ?? "",
    whatsapp: process.env.EXPO_PUBLIC_SUPPORT_WHATSAPP?.replace(/\D/g, "") ?? "",
  },
} as const;

/** Turns a photo address from the server into one the phone can open. */
export function photoAddress(path: string | null | undefined): string | undefined {
  if (!path) return undefined;
  return path.startsWith("/") ? `${config.apiBaseUrl}${path}` : path;
}
