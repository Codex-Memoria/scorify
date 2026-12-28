import { useGoBack } from '@/features/settings/hooks/useGoBack';

/** Where the privacy screen leads: back to the screen it was opened from. */
export interface PrivacyScreenModel {
  readonly back: () => void;
}

/** Reads what the privacy screen needs beyond its text, which is the same in every state. */
export function usePrivacyScreen(): PrivacyScreenModel {
  return { back: useGoBack() };
}
