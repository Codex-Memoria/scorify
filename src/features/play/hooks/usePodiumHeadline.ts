import { ranking } from '@/domain/game/scoring';
import type { Game } from '@/domain/game/types';
import { useParticipantName } from '@/hooks/useParticipantName';
import { NO_FAILURES, useRecordOnce } from '@/features/play/hooks/useRecordOnce';
import { useT } from '@/i18n';
import { podiumEntries } from '@/features/play/utils/podiumPlaces';
import type { PodiumHeadline } from '@/features/play/utils/podiumHeadline';
import { podiumHeadline } from '@/features/play/utils/podiumHeadline';

/**
 * The live podium's headline for `game`, worked out only while the podium shows it: the highlight
 * reads every round. A sentence that cannot be told is logged once.
 */
export function usePodiumHeadline(game: Readonly<Game> | undefined): PodiumHeadline | undefined {
  const tr = useT();
  const name = useParticipantName();
  const result = game && podiumHeadline(tr, game, podiumEntries(tr, ranking(game), game.rulesSnapshot), name);
  useRecordOnce(result?.error ? [result.error] : NO_FAILURES);
  return result?.headline;
}
