import { create } from "zustand";
import { localStorage, STORAGE_KEYS } from "@/services/storage.service";

interface EarningsSettings {
  /** What the rider wants to earn in a day, in naira. */
  goal: number | null;
  isHidden: boolean;
}

interface EarningsSettingsState extends EarningsSettings {
  riderId: string | null;
  isEditingGoal: boolean;
  load: (riderId: string) => Promise<void>;
  change: (settings: Partial<EarningsSettings>) => Promise<void>;
  editGoal: (isEditingGoal: boolean) => void;
}

const DEFAULTS: EarningsSettings = { goal: null, isHidden: false };
const keyFor = (riderId: string) => `${STORAGE_KEYS.EARNINGS_SETTINGS}_${riderId}`;

/** A rider's own choices about how earnings are shown. Kept on this phone only. */
export const useEarningsSettings = create<EarningsSettingsState>((set, get) => ({
  ...DEFAULTS,
  riderId: null,
  isEditingGoal: false,

  load: async (riderId) => {
    set({ ...DEFAULTS, riderId, isEditingGoal: false });
    const saved = await localStorage.get<EarningsSettings>(keyFor(riderId));
    if (saved && get().riderId === riderId) set(saved);
  },

  change: async (settings) => {
    set(settings);
    const { riderId, goal, isHidden } = get();
    if (riderId) await localStorage.set(keyFor(riderId), { goal, isHidden });
  },

  editGoal: (isEditingGoal) => set({ isEditingGoal }),
}));
