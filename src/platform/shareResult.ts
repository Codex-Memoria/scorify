import type { RefObject } from 'react';
import type { HostInstance } from 'react-native';
import { captureRef, releaseCapture } from 'react-native-view-shot';
import * as Sharing from 'expo-sharing';
import { withContext } from '@/lib/errorContext';
import type { ImageSharing } from '@/services/ports';

/**
 * Shares the result card as a PNG. Each capture is released at the next one rather than after the
 * share: on Android the app the user picks may read the image after the share sheet has closed.
 */
export function createResultSharing(): ImageSharing {
  let lastCapture: string | undefined;
  return {
    shareView: (card, dialogTitle) =>
      withContext('Sharing the result', async () => {
        if (lastCapture) releaseCapture(lastCapture);
        // The ref of a rendered View (useEndScreen), kept opaque by the services so they stay free of React Native.
        lastCapture = await captureRef(card as RefObject<HostInstance | null>, { format: 'png', quality: 1, result: 'tmpfile' });
        await Sharing.shareAsync(lastCapture, { mimeType: 'image/png', dialogTitle, UTI: 'public.png' });
      }),
  };
}
