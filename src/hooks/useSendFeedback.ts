import { useRouter } from 'expo-router';
import type { FeedbackMessage } from '@/hooks/useMailTeam';
import { useMailTeam } from '@/hooks/useMailTeam';
import { useServices } from '@/hooks/useServices';

/**
 * Lets the user write to the team: on the app's own page while there is a server to take the message, by mail otherwise.
 * @param onNoMailApp - gets the team's address when no mail app takes the message, to be shown to the user.
 */
export function useSendFeedback(onNoMailApp: (address: string) => void): (message: FeedbackMessage) => Promise<void> {
  const router = useRouter();
  const { feedback } = useServices();
  const mail = useMailTeam(onNoMailApp);

  return async (message) => {
    if (!feedback.takesMessages()) {
      await mail(message);
      return;
    }
    const { kind, game } = message;
    router.push({ pathname: '/message', params: { kind, ...(game === undefined ? {} : { game }) } });
  };
}
