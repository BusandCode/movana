import { toApiError } from "@/api/errors";
import { trackingApi, type LocationPoint } from "@/rider/api/endpoints/tracking.api";
import { localStorage, STORAGE_KEYS } from "@/services/storage.service";

const MAX_STORED = 2000;
const BATCH = 200;

/**
 * Keeps location points on the phone until the server has them, so a trip
 * through an area without signal is still recorded. Steps run one at a time.
 */
class LocationQueue {
  private last: Promise<void> = Promise.resolve();

  private inTurn(step: () => Promise<void>): Promise<void> {
    const result = this.last.then(step);
    this.last = result.catch(() => undefined); // the caller gets the error; the next step still runs
    return result;
  }

  private read = async () =>
    (await localStorage.get<LocationPoint[]>(STORAGE_KEYS.LOCATION_QUEUE)) ?? [];

  add(points: LocationPoint[]): Promise<void> {
    return this.inTurn(async () => {
      const all = [...(await this.read()), ...points].slice(-MAX_STORED);
      await localStorage.set(STORAGE_KEYS.LOCATION_QUEUE, all);
    });
  }

  /** Sends what is waiting. Anything that can't be sent now stays for next time. */
  flush(): Promise<void> {
    return this.inTurn(async () => {
      let waiting = await this.read();
      while (waiting.length > 0) {
        try {
          await trackingApi.sendPoints(waiting.slice(0, BATCH));
        } catch (error) {
          // 400 means the server will never take these points, so don't keep retrying them.
          if (toApiError(error).status !== 400) return;
        }
        waiting = waiting.slice(BATCH);
        await localStorage.set(STORAGE_KEYS.LOCATION_QUEUE, waiting);
      }
    });
  }

  clear(): Promise<void> {
    return this.inTurn(() => localStorage.remove(STORAGE_KEYS.LOCATION_QUEUE));
  }
}

export const locationQueue = new LocationQueue();
