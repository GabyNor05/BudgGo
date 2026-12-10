import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Bill, Debt, Decision, ExportPrefs, Goal, Job, Pot, Profile, Shift, Spend } from './types';
import { uid } from './money';
import { today } from './dates';

/**
 * All data lives on the device (localStorage) for the PWA.
 * Later: swap `storage` for a synced backend without touching screens.
 */
export interface State {
  profile: Profile;
  jobs: Job[];
  shifts: Shift[];
  bills: Bill[];
  pots: Pot[];
  goals: Goal[];
  debts: Debt[];
  spends: Spend[];
  decisions: Decision[];
  exportPrefs: ExportPrefs;

  setProfile: (p: Partial<Profile>) => void;
  upsert: <K extends Collection>(key: K, item: Item<K>) => void;
  remove: (key: Collection, id: string) => void;
  addToGoal: (id: string, amount: number) => void;
  setExportPrefs: (p: Partial<ExportPrefs>) => void;
  importAll: (data: Partial<State>) => void;
  resetAll: () => void;
}

type Collection = 'jobs' | 'shifts' | 'bills' | 'pots' | 'goals' | 'debts' | 'spends' | 'decisions';
type Item<K extends Collection> = State[K] extends (infer T)[] ? T : never;

const initial = {
  profile: { name: '', onboarded: false, reminderTone: 'gentle' } as Profile,
  jobs: [] as Job[],
  shifts: [] as Shift[],
  bills: [] as Bill[],
  pots: [] as Pot[],
  goals: [] as Goal[],
  debts: [] as Debt[],
  spends: [] as Spend[],
  decisions: [] as Decision[],
  exportPrefs: {
    period: 'week', from: today(), to: today(), jobIds: [], includeTimes: true, includeEarnings: true,
    signature: false, logo: true, template: 'classic', managerName: ''
  } as ExportPrefs
};

export const useStore = create<State>()(
  persist(
    (set) => ({
      ...initial,
      setProfile: (p) => set((s) => ({ profile: { ...s.profile, ...p } })),
      upsert: (key, item) => set((s) => {
        const list = s[key] as { id: string }[];
        const it = item as unknown as { id: string };
        const exists = list.some((x) => x.id === it.id);
        return { [key]: exists ? list.map((x) => (x.id === it.id ? it : x)) : [...list, it] } as Partial<State>;
      }),
      remove: (key, id) => set((s) => ({ [key]: (s[key] as { id: string }[]).filter((x) => x.id !== id) } as Partial<State>)),
      addToGoal: (id, amount) => set((s) => ({
        goals: s.goals.map((g) => g.id === id ? { ...g, saved: Math.max(0, g.saved + amount), history: [...g.history, { date: today(), amount }] } : g)
      })),
      setExportPrefs: (p) => set((s) => ({ exportPrefs: { ...s.exportPrefs, ...p } })),
      importAll: (data) => set(() => ({ ...initial, ...data })),
      resetAll: () => set(() => ({ ...initial }))
    }),
    { name: 'budggo-v1', version: 1 }
  )
);

export const newId = uid;
