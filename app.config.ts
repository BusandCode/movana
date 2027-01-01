import type { ConfigContext, ExpoConfig } from "expo/config";
import { withGradleProperties } from "expo/config-plugins";

const SHRINK_CODE = "android.enableMinifyInReleaseBuilds";

/**
 * Expo 58 shrinks Android code by default. That removes a part of WorkManager,
 * which react-native-maps brings in, and the app then closes as it opens:
 * https://github.com/react-native-maps/react-native-maps/issues/6044
 */
const withoutCodeShrinking = (config: ExpoConfig): ExpoConfig =>
  withGradleProperties(config, (gradle) => {
    gradle.modResults = [
      ...gradle.modResults.filter((item) => item.type !== "property" || item.key !== SHRINK_CODE),
      { type: "property", key: SHRINK_CODE, value: "false" },
    ];
    return gradle;
  });

/** Everything is in app.json except the Google Maps key, which stays out of the repository. */
export default ({ config }: ConfigContext): ExpoConfig =>
  withoutCodeShrinking({
    ...config,
    name: config.name ?? "Movana",
    slug: config.slug ?? "movana",
    android: {
      ...config.android,
      config: { googleMaps: { apiKey: process.env.GOOGLE_MAPS_API_KEY } },
    },
  });
