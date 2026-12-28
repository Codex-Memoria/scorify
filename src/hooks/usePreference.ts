import type { Preference } from '@/domain/preferences';
import { preferenceValue } from '@/domain/preferences';
import { useServices } from '@/hooks/useServices';
import { usePreferenceValue } from '@/store/selectors';

/**
 * A display preference, remembered across launches. Every hook reading the same preference shares
 * its value in the store, so a switch in the settings applies at once where it is used.
 */
export function usePreference<T extends string>(preference: Preference<T>): readonly [T, (next: T) => void] {
  const { preferences } = useServices();
  const value = preferenceValue(preference, usePreferenceValue(preference.key));
  const update = (next: T): void => preferences.set(preference.key, next);
  return [value, update];
}
