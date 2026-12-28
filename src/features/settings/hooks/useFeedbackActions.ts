import { useRouter } from 'expo-router';
import { Bug, Compass, Lightbulb } from 'lucide-react-native';
import { useAction } from '@/hooks/useAction';
import { useSendFeedback } from '@/hooks/useSendFeedback';
import { useServices } from '@/hooks/useServices';
import { useT } from '@/i18n';
import type { SettingsAction } from '@/features/settings/components/ActionRows';
import type { ShowNotice } from '@/ui/feedback/NoticeBanner';

/**
 * The help rows of the settings: the guided tour again, then an idea or a bug mailed to the team once there is an address to write to.
 * @param showNotice - gives the address in the screen when no mail app takes the message; a message takes the previous notice down first.
 */
export function useFeedbackActions(showNotice: ShowNotice): readonly SettingsAction[] {
  const { feedback: tr, newGame } = useT();
  const router = useRouter();
  const { feedback, tour } = useServices();
  const send = useSendFeedback((address) => showNotice({ kind: 'info', title: tr.noMailTitle, message: tr.noMailBody(address) }));

  const [runFeedback] = useAction(async (kind: 'idea' | 'bug'): Promise<void> => {
    const subject = kind === 'bug' ? tr.bugSubject : tr.ideaSubject;
    const intro = kind === 'bug' ? tr.bugBody : tr.ideaBody;
    showNotice(undefined);
    await send({ kind, subject, intro });
  });
  const restartTour = (): void => {
    // The tour runs on the home, under this screen: its bubble shows once the home is back.
    router.dismissAll();
    tour.start(newGame.quickName);
  };
  const tourAction: SettingsAction = { key: 'tour', icon: Compass, title: tr.tour, sub: tr.tourSub, onPress: restartTour };
  if (feedback.supportEmail() === null) return [tourAction];

  return [
    tourAction,
    { key: 'idea', icon: Lightbulb, title: tr.idea, sub: tr.ideaSub, onPress: () => runFeedback('idea') },
    { key: 'bug', icon: Bug, title: tr.bug, sub: tr.bugSub, onPress: () => runFeedback('bug') },
  ];
}
