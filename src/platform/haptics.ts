import * as ExpoHaptics from 'expo-haptics';
import type { ErrorLog, Haptics } from '@/services/ports';

/** The phone's vibrations. A phone without them, or one that refuses, stays still; the refusal goes to `errors`. */
export function createHaptics(errors: Pick<ErrorLog, 'record'>): Haptics {
  const recordRefusal = (e: unknown) => errors.record('error', new Error('Haptic feedback refused', { cause: e }));
  return {
    selection() {
      ExpoHaptics.selectionAsync().catch(recordRefusal);
    },
    success() {
      ExpoHaptics.notificationAsync(ExpoHaptics.NotificationFeedbackType.Success).catch(recordRefusal);
    },
  };
}
