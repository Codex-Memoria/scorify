import { Linking } from 'react-native';
import * as StoreReview from 'expo-store-review';
import { withContext } from '@/lib/errorContext';
import type { ErrorLog, FeedbackChannels } from '@/services/ports';
import { buildInfo } from './buildInfo';

/** The mail app and the store's review window; why a mail app did not open goes to `errors`. */
export function createFeedbackChannels(errors: Pick<ErrorLog, 'record'>): FeedbackChannels {
  return {
    async openMail(url) {
      try {
        await Linking.openURL(url);
        return 'opened';
      } catch (e) {
        // Linking rejects when no installed app handles mailto: links; the log keeps any other cause.
        errors.record('error', new Error('Mail app not opened', { cause: e }));
        return 'noMailApp';
      }
    },
    buildInfo,
    canRequestReview: () => withContext('Checking the store review', () => StoreReview.isAvailableAsync()),
    requestReview: () => withContext('Requesting the store review', () => StoreReview.requestReview()),
  };
}
