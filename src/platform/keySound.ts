import { requireNativeModule } from 'expo';
import type { ErrorLog, KeySound } from '@/services/ports';

/** The app's own module (modules/key-sound). */
interface NativeKeySound {
  play(): Promise<void>;
}

/** The sound of the phone's own keyboard, which its settings and its silent mode turn off; a sound refused goes to `errors`. */
export function createKeySound(errors: Pick<ErrorLog, 'record'>): KeySound {
  const native = requireNativeModule<NativeKeySound>('KeySound');

  return {
    play() {
      native.play().catch((e: unknown) => errors.record('error', new Error('Key sound refused', { cause: e })));
    },
  };
}
