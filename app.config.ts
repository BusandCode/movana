import type { ConfigContext, ExpoConfig } from "expo/config";

/** Everything is in app.json except the Google Maps key, which stays out of the repository. */
export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: config.name ?? "Movana",
  slug: config.slug ?? "movana",
  android: {
    ...config.android,
    config: { googleMaps: { apiKey: process.env.GOOGLE_MAPS_API_KEY } },
  },
});
