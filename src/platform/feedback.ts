import { Linking } from 'react-native';
import * as StoreReview from 'expo-store-review';
import { withContext } from '@/lib/errorContext';
import type { ErrorLog, FeedbackChannels } from '@/services/ports';
import { buildInfo } from './buildInfo';

/** The mail app and the store's review window; a mail app that did not open is noted in `errors`. */
export function createFeedbackChannels(errors: Pick<ErrorLog, 'record'>): FeedbackChannels {
  return {
    async openMail(url) {
      try {
        await Linking.openURL(url);
        return 'opened';
      } catch {
        // The rejection quotes the whole link, so what the person wrote: the log, which may leave the phone, goes without it.
        errors.record('error', new Error('Mail app not opened'));
        return 'noMailApp';
      }
    },
    buildInfo,
    canRequestReview: () => withContext('Checking the store review', () => StoreReview.isAvailableAsync()),
    requestReview: () => withContext('Requesting the store review', () => StoreReview.requestReview()),
  };
}
