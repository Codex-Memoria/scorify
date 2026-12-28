import type { FeedbackMail } from '@/domain/feedback/feedbackMail';
import { useServices } from '@/hooks/useServices';
import { useI18n } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';

/** What the screen says of a message; the theme and language are added on the way. */
export type FeedbackMessage = Pick<FeedbackMail, 'kind' | 'subject' | 'intro' | 'game'>;

/**
 * Opens the mail app on a message to the team.
 * @param onNoMailApp - gets the team's address when no mail app takes the message, to be shown to the user.
 */
export function useSendFeedback(onNoMailApp: (address: string) => void): (message: FeedbackMessage) => Promise<void> {
  const th = useTheme();
  const { locale } = useI18n();
  const { feedback } = useServices();

  return async (message) => {
    const address = feedback.supportEmail();
    const outcome = await feedback.send({ ...message, theme: th.id, locale });
    if (outcome === 'noMailApp' && address) onNoMailApp(address);
  };
}
