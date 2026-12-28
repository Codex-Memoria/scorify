import { useRouter } from 'expo-router';
import { Bug, Compass, Dices, Lightbulb, Star } from 'lucide-react-native';
import { useAction } from '@/hooks/useAction';
import { useSendFeedback } from '@/hooks/useSendFeedback';
import { useServices } from '@/hooks/useServices';
import { useT } from '@/i18n';
import type { SettingsAction } from '@/features/settings/components/ActionRows';
import type { ShowNotice } from '@/ui/feedback/NoticeBanner';

/**
 * The help rows of the settings: the guided tour again, then the app's store page once it has one, and an idea, a game to add or
 * a bug told to the team once there is an address to write to.
 * @param showNotice - gives the address in the screen when no mail app takes the message; a message takes the previous notice down first.
 */
export function useFeedbackActions(showNotice: ShowNotice): readonly SettingsAction[] {
  const { feedback: tr, message: words, newGame } = useT();
  const router = useRouter();
  const { device, feedback, tour } = useServices();
  const reviewPage = feedback.reviewPage();
  const send = useSendFeedback((address) => showNotice({ kind: 'info', title: tr.noMailTitle, message: tr.noMailBody(address) }));

  const [runFeedback] = useAction(async (kind: 'idea' | 'bug' | 'missingGame'): Promise<void> => {
    const mails = {
      idea: { subject: tr.ideaSubject, intro: tr.ideaBody },
      bug: { subject: tr.bugSubject, intro: tr.bugBody },
      missingGame: { subject: words.missingGameSubject, intro: words.prompts.missingGame },
    };
    showNotice(undefined);
    await send({ kind, ...mails[kind] });
  });
  const restartTour = (): void => {
    // The tour runs on the home, under this screen: its bubble shows once the home is back.
    router.dismissAll();
    tour.start(newGame.quickName);
  };
  // The page, not the review window: the store may keep the window from showing, and the press would do nothing.
  const [openReviewPage] = useAction((page: string) => device.links.open(page));
  const rate: readonly SettingsAction[] =
    reviewPage === null ? [] : [{ key: 'rate', icon: Star, title: tr.rate, sub: tr.rateSub, onPress: () => openReviewPage(reviewPage) }];
  const write: readonly SettingsAction[] =
    feedback.supportEmail() === null
      ? []
      : [
          { key: 'idea', icon: Lightbulb, title: tr.idea, sub: tr.ideaSub, onPress: () => runFeedback('idea') },
          {
            key: 'missingGame',
            icon: Dices,
            title: words.missingGame,
            sub: words.missingGameSub,
            onPress: () => runFeedback('missingGame'),
          },
          { key: 'bug', icon: Bug, title: tr.bug, sub: tr.bugSub, onPress: () => runFeedback('bug') },
        ];

  return [{ key: 'tour', icon: Compass, title: tr.tour, sub: tr.tourSub, onPress: restartTour }, ...rate, ...write];
}
