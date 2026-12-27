import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import type { ErrorLog, ScreenWake } from '@/services/ports';

/** The name the app's hold on the screen goes by, so a second hold from elsewhere would not release it. */
const HOLD_TAG = 'game';

/**
 * Keeps the screen on while a game is played. A phone that refuses (battery
 * saver) leaves the screen to turn off, which is harmless; the refusal goes to `errors`.
 */
export function createScreenWake(errors: Pick<ErrorLog, 'record'>): ScreenWake {
  const recordRefusal = (action: string) => (e: unknown) => errors.record('error', new Error(`Screen ${action} refused`, { cause: e }));
  return {
    hold() {
      activateKeepAwakeAsync(HOLD_TAG).catch(recordRefusal('hold'));
    },
    release() {
      deactivateKeepAwake(HOLD_TAG).catch(recordRefusal('release'));
    },
  };
}
