import { create } from "zustand";
import type { Place } from "@/types/delivery";
import type { Delivery, DeliveryType } from "@/customer/types/delivery";
import { newRequestKey } from "@/utils/requestKey";

export type StopName = "pickup" | "dropoff";

export interface StopDraft {
  place: Place | null;
  name: string;
  phone: string;
}

export interface RequestDraft {
  /** Stays the same while the same request is tried again. Any change makes it a new one. */
  requestKey: string;
  pickup: StopDraft;
  dropoff: StopDraft;
  description: string;
  quantity: number;
  deliveryType: DeliveryType;
}

interface RequestState {
  draft: RequestDraft;
  change: (change: Partial<Omit<RequestDraft, "requestKey" | StopName>>) => void;
  changeStop: (stop: StopName, change: Partial<StopDraft>) => void;
  /** Opens the form, with anything already filled in. The customer usually hands the parcel over. */
  open: (sender: { name: string; phone: string }) => void;
  clear: () => void;
  /** The same parcel, people and places as an earlier delivery. */
  startFrom: (delivery: Delivery) => void;
}

const EMPTY_STOP: StopDraft = { place: null, name: "", phone: "" };

const blank = (): RequestDraft => ({
  requestKey: newRequestKey(),
  pickup: EMPTY_STOP,
  dropoff: EMPTY_STOP,
  description: "",
  quantity: 1,
  deliveryType: "STANDARD",
});

/** The request being filled in. Lives here because choosing a place is a screen of its own. */
export const useRequestStore = create<RequestState>((set) => ({
  draft: blank(),
  change: (change) =>
    set(({ draft }) => ({ draft: { ...draft, ...change, requestKey: newRequestKey() } })),
  changeStop: (stop, change) =>
    set(({ draft }) => ({
      draft: { ...draft, [stop]: { ...draft[stop], ...change }, requestKey: newRequestKey() },
    })),
  open: ({ name, phone }) =>
    set(({ draft }) => {
      const isStarted = draft.pickup.name !== "" || draft.pickup.place !== null;
      return isStarted ? {} : { draft: { ...draft, pickup: { place: null, name, phone } } };
    }),
  clear: () => set({ draft: blank() }),
  startFrom: ({ pickup, dropoff, package: parcel, deliveryType }) => {
    const toDraft = ({ name, phone, address, coordinates }: Delivery["pickup"]): StopDraft => ({
      name,
      phone,
      place: { address, coordinates },
    });
    set({
      draft: {
        requestKey: newRequestKey(),
        pickup: toDraft(pickup),
        dropoff: toDraft(dropoff),
        description: parcel.description,
        quantity: parcel.quantity,
        deliveryType,
      },
    });
  },
}));
