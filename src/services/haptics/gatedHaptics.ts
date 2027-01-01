import type { Haptics } from '@/services/ports';

/** The vibrations of `haptics`, each felt only while `allowed` says so: the user's settings, read at each call. */
export function gatedHaptics(haptics: Haptics, allowed: (kind: keyof Haptics) => boolean): Haptics {
  return {
    selection: () => {
      if (allowed('selection')) haptics.selection();
    },
    success: () => {
      if (allowed('success')) haptics.success();
    },
    key: () => {
      if (allowed('key')) haptics.key();
    },
  };
}
