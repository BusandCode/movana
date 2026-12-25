import { errorMessage } from "@/api/errors";
import { ridersApi } from "@/rider/api/endpoints/riders.api";
import { locationQueue } from "@/rider/services/location-queue";
import { locationService } from "@/rider/services/location.service";
import type { RiderProfile } from "@/rider/types/rider";

/** So a rider who signs out isn't offered deliveries. Needs the sign-in, so it goes first. */
export async function goOffline(rider: RiderProfile): Promise<void> {
  if (rider.isAvailable) await ridersApi.updateAvailability(false);
}

/**
 * Stops sharing location and drops the points still waiting on the phone, so
 * they can't be sent as someone else's. The phone may be shared.
 */
export async function forgetLocation(): Promise<void> {
  try {
    await locationService.stopTracking();
  } catch (error) {
    console.warn(`Location sharing didn't stop: ${errorMessage(error)}`);
  }
  await locationQueue.clear();
}
