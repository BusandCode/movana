import { create } from "zustand";
import type { Coordinates } from "@/types/delivery";

interface LiveState {
  /** Goes up whenever a delivery may have changed. Screens that show deliveries load again when it does. */
  revision: number;
  /** Where riders are now, by delivery. */
  positions: Record<string, Coordinates>;
  deliveriesChanged: () => void;
  riderMoved: (deliveryId: string, position: Coordinates) => void;
  reset: () => void;
}

export const useLiveStore = create<LiveState>((set) => ({
  revision: 0,
  positions: {},
  deliveriesChanged: () => set(({ revision }) => ({ revision: revision + 1 })),
  riderMoved: (deliveryId, position) =>
    set(({ positions }) => ({ positions: { ...positions, [deliveryId]: position } })),
  reset: () => set({ positions: {} }),
}));
