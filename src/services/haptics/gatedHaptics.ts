import type { Haptics } from '@/services/ports';

/** The vibrations of `haptics`, felt only while `allowed` says so: the user's setting, read at each call. */
export function gatedHaptics(haptics: Haptics, allowed: () => boolean): Haptics {
  return {
    selection: () => {
      if (allowed()) haptics.selection();
    },
    success: () => {
      if (allowed()) haptics.success();
    },
  };
}
