import { create } from "zustand";
import type { CustomerProfile } from "@/customer/types/customer";
import type { RiderProfile } from "@/rider/types/rider";
import { sessionService } from "@/services/session.service";

/** An account is one or the other, never both. The server decides which. */
type Account =
  | { customer: CustomerProfile; rider: null }
  | { customer: null; rider: RiderProfile }
  | { customer: null; rider: null };

type AuthState = Account & {
  /** Opens the customer or the rider side of the app. */
  signedIn: (account: { customer: CustomerProfile } | { rider: RiderProfile }) => void;
  signedOut: () => void;
  /** New details for the account that is signed in. Ignored when they arrive after it signed out. */
  setCustomer: (customer: CustomerProfile) => void;
  setRider: (rider: RiderProfile) => void;
};

const NOBODY = { customer: null, rider: null };

export const useAuthStore = create<AuthState>((set) => ({
  ...NOBODY,
  signedIn: (account) => set({ ...NOBODY, ...account } as Account),
  signedOut: () => set(NOBODY),
  setCustomer: (customer) =>
    set((state) => (state.customer?.id === customer.id ? { customer, rider: null } : state)),
  setRider: (rider) =>
    set((state) => (state.rider?.id === rider.id ? { rider, customer: null } : state)),
}));

sessionService.setEndedHandler(() => useAuthStore.getState().signedOut());
