import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type ConstantsSet = {
  id: string;
  name: string;
  description?: string;
  values: Record<string, unknown>;
  createdAt: string;
};

type State = { sets: Record<string, ConstantsSet>; activeSetId: string | null };
type Actions = {
  upsertSet: (s: ConstantsSet) => void;
  deleteSet: (id: string) => void;
  setActive: (id: string | null) => void;
  updateValue: (setId: string, key: string, value: unknown) => void;
};

export const useConstantsStore = create<State & Actions>()(
  persist(
    (set) => ({
      sets: {},
      activeSetId: null,
      upsertSet: (s) => set((st) => ({ sets: { ...st.sets, [s.id]: s } })),
      deleteSet: (id) =>
        set((st) => ({
          sets: Object.fromEntries(Object.entries(st.sets).filter(([k]) => k !== id)),
        })),
      setActive: (id) => set({ activeSetId: id }),
      updateValue: (setId, key, value) =>
        set((st) => {
          const cur = st.sets[setId];
          if (!cur) return {};
          return { sets: { ...st.sets, [setId]: { ...cur, values: { ...cur.values, [key]: value } } } };
        }),
    }),
    { name: 'sg-constants' },
  ),
);
