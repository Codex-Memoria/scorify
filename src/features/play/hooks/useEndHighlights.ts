import type { Title } from '@/domain/awards/awardTitles';
import { titlesOf } from '@/domain/awards/awardTitles';
import { gameHighlights } from '@/domain/awards/roundHighlights';
import { isFinished } from '@/domain/game/lifecycle';
import type { Game } from '@/domain/game/types';
import { useParticipantName } from '@/hooks/useParticipantName';
import { NO_FAILURES, useRecordOnce } from '@/features/play/hooks/useRecordOnce';
import { useT } from '@/i18n';
import { useLiveGames } from '@/store/selectors';
import type { TimelineEntry } from '@/features/play/utils/roundHighlightText';
import { timelineEntries } from '@/features/play/utils/roundHighlightText';

/** What the end screen tells beyond the ranking: the titles the seats earned and the round-by-round highlights. */
export interface EndHighlights {
  readonly titles: readonly Title[];
  readonly timeline: readonly TimelineEntry[];
}

const NONE: EndHighlights = { titles: [], timeline: [] };

/** The titles and highlights of a finished game, none for another; a highlight that cannot be told is logged once and left out. */
export function useEndHighlights(game: Game | undefined): EndHighlights {
  const tr = useT();
  const name = useParticipantName();
  const games = useLiveGames();
  const finished = game && isFinished(game) ? game : undefined;
  const told = finished && timelineEntries({ tr, game: finished, highlights: gameHighlights(finished), name });
  useRecordOnce(told?.failures ?? NO_FAILURES);
  if (!finished || !told) return NONE;
  return { titles: titlesOf(finished, games), timeline: told.entries };
}
