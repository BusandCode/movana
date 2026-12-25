import { create } from "zustand";
import { payoutsApi } from "@/rider/api/endpoints/payouts.api";
import type { Wallet } from "@/rider/types/wallet";

interface WalletState {
  /** Null until it has loaded. */
  wallet: Wallet | null;
  isWithdrawing: boolean;
  refresh: () => Promise<void>;
  showWithdraw: (isWithdrawing: boolean) => void;
  reset: () => void;
}

/** What the rider can withdraw. The server works it out. */
export const useWalletStore = create<WalletState>((set) => ({
  wallet: null,
  isWithdrawing: false,
  refresh: async () => {
    const { data } = await payoutsApi.getWallet();
    set({ wallet: data.data });
  },
  showWithdraw: (isWithdrawing) => set({ isWithdrawing }),
  reset: () => set({ wallet: null, isWithdrawing: false }),
}));
