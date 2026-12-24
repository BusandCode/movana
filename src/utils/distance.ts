import type { Coordinates } from "@/types/delivery";

const METRES_PER_DEGREE = 111_320;

/** Close enough for places a few kilometres apart. */
export function metresBetween(a: Coordinates, b: Coordinates): number {
  const north = (a.latitude - b.latitude) * METRES_PER_DEGREE;
  const east = (a.longitude - b.longitude) * METRES_PER_DEGREE * Math.cos((a.latitude * Math.PI) / 180);
  return Math.hypot(north, east);
}
