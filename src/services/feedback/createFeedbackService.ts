import type { FeedbackMail } from '@/domain/feedback/feedbackMail';
import { feedbackMailUrl } from '@/domain/feedback/feedbackMail';
import type { FeedbackChannels } from '@/services/ports';

/** Where Scorify's team is reached. */
export interface FeedbackSetup {
  /** Shown to users; null while there is no address, which hides every way to write. */
  readonly supportEmail: string | null;
}

/** What became of a message: opened in the mail app, no mail app to open it, or no address to send it to. */
export type FeedbackOutcome = 'opened' | 'noMailApp' | 'noAddress';

/** Messages mailed to the team. */
export interface FeedbackService {
  /** Where the messages land, null while there is no address. */
  readonly supportEmail: () => string | null;
  /** Opens the mail app with the message; says when no mail app or no address could take it. */
  readonly send: (mail: Readonly<FeedbackMail>) => Promise<FeedbackOutcome>;
}

/** What the feedback service is built from. */
export interface FeedbackServiceDeps {
  readonly feedback: Pick<FeedbackChannels, 'openMail' | 'buildInfo'>;
  readonly feedbackSetup: FeedbackSetup;
}

/** Builds the feedback service over the phone's mail app, for the address of `feedbackSetup`. */
export function createFeedbackService({ feedback, feedbackSetup }: FeedbackServiceDeps): FeedbackService {
  return {
    supportEmail: () => feedbackSetup.supportEmail,
    send: async (mail) => {
      const address = feedbackSetup.supportEmail;
      if (address === null) return 'noAddress';

      return feedback.openMail(feedbackMailUrl(address, mail, feedback.buildInfo()));
    },
  };
}
