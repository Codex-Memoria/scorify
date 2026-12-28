import type { FeedbackMail } from '@/domain/feedback/feedbackMail';
import { feedbackMailUrl } from '@/domain/feedback/feedbackMail';
import { hasPlayedEnoughToReview } from '@/domain/feedback/reviewTiming';
import { preferenceValue, REVIEW_REQUEST } from '@/domain/preferences';
import type { ErrorLog, FeedbackChannels } from '@/services/ports';
import type { PreferencesService } from '@/services/preferences/createPreferencesService';
import type { AppStore } from '@/store/store';

/** Where Scorify stands outside the app: where its team is reached, and where its reviews are written. */
export interface FeedbackSetup {
  /** Shown to users; null while there is no address, which hides every way to write. */
  readonly supportEmail: string | null;
  /** The page of this phone's store where a review is written; null until the app is public there. */
  readonly reviewPage: string | null;
}

/** What became of a message: opened in the mail app, no mail app to open it, or no address to send it to. */
export type FeedbackOutcome = 'opened' | 'noMailApp' | 'noAddress';

/** Messages mailed to the team, and the store review. */
export interface FeedbackService {
  /** Where the messages land, null while there is no address. */
  readonly supportEmail: () => string | null;
  /** The store page a review is written on, null while there is none. */
  readonly reviewPage: () => string | null;
  /**
   * Asks the store for its review window, once in the life of the install, when it is due (decision 0046): the app is on
   * the store, enough games were played, no guided tour runs and nothing went wrong since the app started.
   * @throws Error when the store refuses the request, which stays due.
   */
  readonly requestDueReview: () => Promise<void>;
  /** Opens the mail app with the message; says when no mail app or no address could take it. */
  readonly send: (mail: Readonly<FeedbackMail>) => Promise<FeedbackOutcome>;
}

/** What the feedback service is built from. */
export interface FeedbackServiceDeps {
  readonly feedback: FeedbackChannels;
  readonly feedbackSetup: FeedbackSetup;
  readonly store: AppStore;
  readonly preferences: Pick<PreferencesService, 'set'>;
  readonly errorLog: Pick<ErrorLog, 'hasRecorded'>;
}

/** Builds the feedback service over the phone's mail app and review window, for the address and the page of `feedbackSetup`. */
export function createFeedbackService({ feedback, feedbackSetup, store, preferences, errorLog }: FeedbackServiceDeps): FeedbackService {
  const isReviewDue = (): boolean => {
    const { games, tour, preferences: kept } = store.getState();
    // The tour's trial game is among the games until the tour ends.
    if (feedbackSetup.reviewPage === null || tour || errorLog.hasRecorded()) return false;

    return preferenceValue(REVIEW_REQUEST, kept[REVIEW_REQUEST.key]) === 'pending' && hasPlayedEnoughToReview(games);
  };

  return {
    supportEmail: () => feedbackSetup.supportEmail,
    reviewPage: () => feedbackSetup.reviewPage,
    requestDueReview: async () => {
      if (!isReviewDue() || !(await feedback.canRequestReview())) return;
      await feedback.requestReview();
      preferences.set(REVIEW_REQUEST.key, 'done');
    },
    send: async (mail) => {
      const address = feedbackSetup.supportEmail;
      if (address === null) return 'noAddress';

      return feedback.openMail(feedbackMailUrl(address, mail, feedback.buildInfo()));
    },
  };
}
