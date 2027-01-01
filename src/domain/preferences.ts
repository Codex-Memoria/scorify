import { keysOf } from '@/lib/records';

/** The keys the display preferences are stored under, those of the preferences declared below. */
export type PreferenceKey = keyof typeof PREFERENCES;

/** A display preference: the key it is stored under, the values it takes, and the one it has until set. */
export interface Preference<T extends string> {
  readonly key: PreferenceKey;
  readonly values: readonly T[];
  readonly fallback: T;
}

/** Whether a banner tells what happened after each round (on by default). */
export const ROUND_HIGHLIGHTS: Preference<'on' | 'off'> = { key: 'roundHighlights', values: ['on', 'off'], fallback: 'on' };

/** « Comment compter les points » open or folded under the round being typed (folded by default). */
export const SCORING_HELP: Preference<'open' | 'closed'> = { key: 'scoringHelp', values: ['open', 'closed'], fallback: 'closed' };

/** Whether the screen stays on while a game is played (on by default). */
export const KEEP_SCREEN_ON: Preference<'on' | 'off'> = { key: 'keepScreenOn', values: ['on', 'off'], fallback: 'on' };

/** Whether the phone vibrates on a choice or a saved round (on by default). */
export const HAPTICS: Preference<'on' | 'off'> = { key: 'haptics', values: ['on', 'off'], fallback: 'on' };

/** What types the scores of a round: the app's own number pad (by default) or the phone's keyboard (decision 0051). */
export const SCORE_KEYS: Preference<'phone' | 'app'> = { key: 'scoreKeys', values: ['app', 'phone'], fallback: 'app' };

/** Whether what the app's own number pad types is felt under the finger, among the phone's vibrations (on by default). */
export const KEY_HAPTICS: Preference<'on' | 'off'> = { key: 'keyHaptics', values: ['on', 'off'], fallback: 'on' };

/** Whether the guided tour was offered yet: `pending` until the answer, whichever it is (decision 0029). */
export const TOUR_OFFERED: Preference<'pending' | 'done'> = { key: 'tourOffered', values: ['pending', 'done'], fallback: 'pending' };

/** Whether the store review was requested yet: `pending` until the phone took the request, then never again (decision 0046). */
export const REVIEW_REQUEST: Preference<'pending' | 'done'> = { key: 'reviewRequest', values: ['pending', 'done'], fallback: 'pending' };

/** Whether the user was asked what the app may send: `pending` until the answer, whichever it is (decision 0048). */
export const CONSENT_QUESTION: Preference<'pending' | 'done'> = { key: 'consentQuestion', values: ['pending', 'done'], fallback: 'pending' };

/** Whether the app may send its technical errors (never without the user's yes). */
export const SEND_ERRORS: Preference<'on' | 'off'> = { key: 'sendErrors', values: ['on', 'off'], fallback: 'off' };

/** Whether the app may send usage statistics (never without the user's yes). */
export const SEND_USAGE: Preference<'on' | 'off'> = { key: 'sendUsage', values: ['on', 'off'], fallback: 'off' };

/** Every preference by its key; the keys of this table are the PreferenceKey union. */
const PREFERENCES = {
  roundHighlights: ROUND_HIGHLIGHTS,
  scoringHelp: SCORING_HELP,
  keepScreenOn: KEEP_SCREEN_ON,
  haptics: HAPTICS,
  scoreKeys: SCORE_KEYS,
  keyHaptics: KEY_HAPTICS,
  tourOffered: TOUR_OFFERED,
  reviewRequest: REVIEW_REQUEST,
  consentQuestion: CONSENT_QUESTION,
  sendErrors: SEND_ERRORS,
  sendUsage: SEND_USAGE,
} as const satisfies Readonly<Record<string, Preference<string>>>;

/** Every preference's key, which the app loads from storage at launch. */
export const PREFERENCE_KEYS: readonly PreferenceKey[] = keysOf(PREFERENCES);

/** The value of `preference` that `raw` names; its fallback until one is stored, or for a value it no longer takes. */
export function preferenceValue<T extends string>({ values, fallback }: Preference<T>, raw: string | undefined): T {
  return values.find((value) => value === raw) ?? fallback;
}
