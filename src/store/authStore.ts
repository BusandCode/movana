import { create } from "zustand";
import { sessionService } from "@/services/session.service";
import type { CustomerProfile } from "@/types/customer";

interface AuthState {
  customer: CustomerProfile | null;
  isAuthenticated: boolean;
  setCustomer: (customer: CustomerProfile) => void;
  signedOut: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  customer: null,
  isAuthenticated: false,
  setCustomer: (customer) => set({ customer, isAuthenticated: true }),
  signedOut: () => set({ customer: null, isAuthenticated: false }),
}));

sessionService.setEndedHandler(() => useAuthStore.getState().signedOut());
