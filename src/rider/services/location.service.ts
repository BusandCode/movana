import { isRunningInExpoGo } from "expo";
import * as Location from "expo-location";
import * as TaskManager from "expo-task-manager";
import { Platform } from "react-native";
import type { LocationPoint } from "@/rider/api/endpoints/tracking.api";
import { locationQueue } from "@/rider/services/location-queue";
import type { Coordinates } from "@/types/delivery";

const TASK = "movana-background-location-task";
const EVERY_MS = 10_000;
const EVERY_METRES = 20;
const POSITION_TIMEOUT_MS = 6000;

// Expo Go can't track in the background, so there it only works while the app is open.
const isExpoGo = isRunningInExpoGo();

const toPoint = ({ coords, timestamp }: Location.LocationObject): LocationPoint => ({
  latitude: coords.latitude,
  longitude: coords.longitude,
  timestamp: new Date(timestamp).toISOString(),
});

async function report(locations: Location.LocationObject[]): Promise<void> {
  await locationQueue.add(locations.map(toPoint));
  await locationQueue.flush();
}

// Must be defined when the app loads, because the phone may start the app just to run it.
TaskManager.defineTask<{ locations: Location.LocationObject[] }>(TASK, async ({ data, error }) => {
  if (error) {
    console.warn(`Location updates stopped: ${error.message}`);
    return;
  }
  if (data?.locations?.length) await report(data.locations);
});

class LocationService {
  private watcher: Location.LocationSubscription | null = null;

  async hasPermission(): Promise<boolean> {
    return (await Location.getForegroundPermissionsAsync()).granted;
  }

  /**
   * On iPhone, sharing with the screen locked needs "Always", so that is asked
   * for too. Android shows a lasting notification instead and doesn't need it.
   */
  async requestPermission(): Promise<boolean> {
    const { granted } = await Location.requestForegroundPermissionsAsync();
    if (granted && Platform.OS === "ios" && !isExpoGo) {
      await Location.requestBackgroundPermissionsAsync();
    }
    return granted;
  }

  /** Where the rider is, or null when the phone can't say within a few seconds. */
  async getPosition(): Promise<Coordinates | null> {
    const location = await this.read();
    return location && { latitude: location.coords.latitude, longitude: location.coords.longitude };
  }

  /** Tells the server where the rider is now, so nearby deliveries come first. */
  async reportPosition(): Promise<void> {
    const location = await this.read();
    if (location) await report([location]);
  }

  private async read(): Promise<Location.LocationObject | null> {
    if (!(await this.hasPermission())) return null;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const tooLong = new Promise<null>((resolve) => {
      timer = setTimeout(() => resolve(null), POSITION_TIMEOUT_MS);
    });
    try {
      return await Promise.race([
        Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High }),
        tooLong,
      ]);
    } catch {
      return null; // location is switched off on the phone
    } finally {
      clearTimeout(timer);
    }
  }

  async startTracking(): Promise<void> {
    if (!(await this.hasPermission())) return;
    if (isExpoGo) {
      this.watcher ??= await Location.watchPositionAsync(
        { accuracy: Location.Accuracy.High, timeInterval: EVERY_MS, distanceInterval: EVERY_METRES },
        (location) => {
          report([location]).catch((error: unknown) => console.warn("Location not saved", error));
        },
      );
      return;
    }
    if (await Location.hasStartedLocationUpdatesAsync(TASK)) return;
    await Location.startLocationUpdatesAsync(TASK, {
      accuracy: Location.Accuracy.High,
      timeInterval: EVERY_MS,
      distanceInterval: EVERY_METRES,
      pausesUpdatesAutomatically: false,
      activityType: Location.ActivityType.AutomotiveNavigation,
      showsBackgroundLocationIndicator: true,
      foregroundService: {
        notificationTitle: "Movana is tracking your delivery",
        notificationBody: "Your location is shared while this delivery is active.",
      },
    });
  }

  async stopTracking(): Promise<void> {
    this.watcher?.remove();
    this.watcher = null;
    if (!isExpoGo && (await Location.hasStartedLocationUpdatesAsync(TASK))) {
      await Location.stopLocationUpdatesAsync(TASK);
    }
  }
}

export const locationService = new LocationService();
