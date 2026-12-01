import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import {
  type Helper,
  type ProgressState,
  type Settings,
  initialProgress,
  recordWin as recordWinRule,
  spendCoins,
} from './progress';

interface Actions {
  /** Save a won level; returns the coins earned. */
  recordWin: (levelId: number, stars: 1 | 2 | 3, score: number) => number;
  /** Pay for a helper; returns false if there aren't enough coins. */
  spend: (helper: Helper) => boolean;
  setSetting: <K extends keyof Settings>(key: K, value: Settings[K]) => void;
  resetProgress: () => void;
}

/** Saved progress (levels, stars, coins, settings), persisted on the device. */
export const useProgress = create<ProgressState & Actions>()(
  persist(
    (set, get) => ({
      ...initialProgress(),
      recordWin: (levelId, stars, score) => {
        const { state, coinsEarned } = recordWinRule(get(), levelId, stars, score);
        set({ levels: state.levels, coins: state.coins });
        return coinsEarned;
      },
      spend: (helper) => {
        const next = spendCoins(get(), helper);
        if (!next) return false;
        set({ coins: next.coins });
        return true;
      },
      setSetting: (key, value) => set({ settings: { ...get().settings, [key]: value } }),
      resetProgress: () => set(initialProgress()),
    }),
    {
      name: 'kelime-progress',
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: ({ levels, coins, settings }) => ({ levels, coins, settings }),
    },
  ),
);

/** True once saved progress has been loaded from the device. */
export function useProgressLoaded(): boolean {
  return useSyncExternalStore(
    (onChange) => useProgress.persist.onFinishHydration(onChange),
    () => useProgress.persist.hasHydrated(),
  );
}
