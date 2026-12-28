import { Bug, Lightbulb } from 'lucide-react-native';
import { useAction } from '@/hooks/useAction';
import { useSendFeedback } from '@/hooks/useSendFeedback';
import { useServices } from '@/hooks/useServices';
import { useT } from '@/i18n';
import type { SettingsAction } from '@/features/settings/components/ActionRows';
import type { ShowNotice } from '@/ui/feedback/NoticeBanner';

/**
 * The help rows of the settings, which mail an idea or a bug to the team; none while there is no address to write to.
 * @param showNotice - gives the address in the screen when no mail app takes the message; a message takes the previous notice down first.
 */
export function useFeedbackActions(showNotice: ShowNotice): readonly SettingsAction[] {
  const tr = useT().feedback;
  const { feedback } = useServices();
  const send = useSendFeedback((address) => showNotice({ kind: 'info', title: tr.noMailTitle, message: tr.noMailBody(address) }));

  const [runFeedback] = useAction(async (kind: 'idea' | 'bug'): Promise<void> => {
    const subject = kind === 'bug' ? tr.bugSubject : tr.ideaSubject;
    const intro = kind === 'bug' ? tr.bugBody : tr.ideaBody;
    showNotice(undefined);
    await send({ kind, subject, intro });
  });
  if (feedback.supportEmail() === null) return [];

  return [
    { key: 'idea', icon: Lightbulb, title: tr.idea, sub: tr.ideaSub, onPress: () => runFeedback('idea') },
    { key: 'bug', icon: Bug, title: tr.bug, sub: tr.bugSub, onPress: () => runFeedback('bug') },
  ];
}
