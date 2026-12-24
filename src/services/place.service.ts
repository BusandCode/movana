import * as Location from "expo-location";
import { Platform } from "react-native";
import type { Coordinates, Place } from "@/types/delivery";

const TIMEOUT_MS = 8000;

/** Movana delivers inside Nigeria, so results from anywhere else are mistakes. */
export const isInNigeria = ({ latitude, longitude }: Coordinates) =>
  latitude >= 4 && latitude <= 14 && longitude >= 2.5 && longitude <= 14.8;

function describe(found: Location.LocationGeocodedAddress): string {
  const { streetNumber, street, name, district, city, subregion, region } = found;
  const line = street ? [streetNumber, street].filter(Boolean).join(" ") : name;
  const parts = [line, district, city ?? subregion, region].filter((part): part is string => !!part);
  return [...new Set(parts)].join(", ");
}

async function inTime<T>(work: Promise<T>): Promise<T | null> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const tooLong = new Promise<null>((resolve) => {
    timer = setTimeout(() => resolve(null), TIMEOUT_MS);
  });
  try {
    return await Promise.race([work, tooLong]);
  } catch {
    return null; // no internet, location switched off, or nothing found
  } finally {
    clearTimeout(timer);
  }
}

/** Turns addresses into map positions and back, with the phone's own maps. Needs no key. */
class PlaceService {
  /** Where the customer is. Null when they said no or the phone can't tell. */
  async whereAmI({ ask }: { ask: boolean }): Promise<Coordinates | null> {
    if (!(await this.isAllowed(ask))) return null;
    const found = await inTime(
      Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }),
    );
    return found && { latitude: found.coords.latitude, longitude: found.coords.longitude };
  }

  async find(address: string): Promise<Coordinates | null> {
    // Android only looks addresses up for apps that may use location.
    if (Platform.OS === "android" && !(await this.isAllowed(true))) return null;
    const found = await inTime(Location.geocodeAsync(`${address}, Nigeria`));
    const match = found?.find(isInNigeria);
    return match ? { latitude: match.latitude, longitude: match.longitude } : null;
  }

  /** An empty text when the phone doesn't know the address. */
  async addressAt(coordinates: Coordinates): Promise<Place["address"]> {
    if (Platform.OS === "android" && !(await this.isAllowed(false))) return "";
    const found = await inTime(Location.reverseGeocodeAsync(coordinates));
    return found?.[0] ? describe(found[0]) : "";
  }

  private async isAllowed(ask: boolean): Promise<boolean> {
    const current = await Location.getForegroundPermissionsAsync();
    if (current.granted || !ask) return current.granted;
    return (await Location.requestForegroundPermissionsAsync()).granted;
  }
}

export const placeService = new PlaceService();
