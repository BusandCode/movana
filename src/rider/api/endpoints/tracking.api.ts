import { apiClient } from "@/api/client";
import type { ApiResponse } from "@/api/types/common.types";
import type { Coordinates } from "@/types/delivery";

export interface LocationPoint extends Coordinates {
  timestamp: string;
}

export const trackingApi = {
  /** The server works out which deliveries the points belong to. At most 200 at a time. */
  sendPoints: (points: LocationPoint[]) =>
    apiClient.post<ApiResponse<null>>("/tracking/location", { points }),
};
