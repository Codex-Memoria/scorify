import { Linking } from 'react-native';
import { withContext } from '@/lib/errorContext';
import type { ExternalLinks } from '@/services/ports';

/** Web pages opened in the phone's browser. */
export const externalLinks: ExternalLinks = {
  open: (url) =>
    withContext('Opening a link', async () => {
      await Linking.openURL(url);
    }),
};
