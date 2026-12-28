import type { StateCreator } from 'zustand';
import type { BackupData } from '@/domain/backup/backup';
import type { PreferenceKey } from '@/domain/preferences';
import { compareGameStarts, comparePlayerNames, compareTemplateAdds } from '@/domain/game/order';
import type { GamesSlice } from './gamesSlice';
import type { PlayersSlice } from './playersSlice';
import type { TemplatesSlice } from './templatesSlice';

/** Whether the app has loaded, the display preferences, and the update that replaces all the data at once. */
export interface AppSlice {
  readonly ready: boolean;
  /** Display preferences by key, as stored; a key never set is absent and reads as its fallback. */
  readonly preferences: Readonly<Partial<Record<PreferenceKey, string>>>;
  setPreference(key: PreferenceKey, value: string): void;
  /** Records the start left out of the load that the user has not seen; 0 once shown. */
  readonly unreadableRecords: number;
  setUnreadableRecords(count: number): void;
  /** Whether the home says that the answer about what the app may send was noted. */
  readonly isConsentNoted: boolean;
  setConsentNoted(isNoted: boolean): void;
  /** Replaces players, templates and games in one update, in the slices' order, drops the round to put back, and marks the app ready (decision 0009). */
  hydrate(data: Readonly<BackupData>): void;
}

type DataSlices = PlayersSlice & TemplatesSlice & GamesSlice;

/** Builds the app slice of the store; its `hydrate` is the one setter that writes the other slices. */
export const createAppSlice: StateCreator<AppSlice & DataSlices, [], [], AppSlice> = (set) => ({
  ready: false,
  preferences: {},
  unreadableRecords: 0,
  setUnreadableRecords: (unreadableRecords) => set({ unreadableRecords }),
  isConsentNoted: false,
  setConsentNoted: (isConsentNoted) => set({ isConsentNoted }),
  setPreference: (key, value) => set((s) => ({ preferences: { ...s.preferences, [key]: value } })),
  hydrate: ({ players, templates, games }) =>
    set({
      players: [...players].sort(comparePlayerNames),
      templates: [...templates].sort(compareTemplateAdds),
      games: [...games].sort(compareGameStarts),
      removedRound: undefined,
      ready: true,
    }),
});
