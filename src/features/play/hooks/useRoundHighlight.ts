import { useEffect, useState } from 'react';
import type { RoundHighlight, RoundHighlightId } from '@/domain/awards/roundHighlights';
import { latestHighlight } from '@/domain/awards/roundHighlights';
import type { Game } from '@/domain/game/types';
import { useParticipantName } from '@/hooks/useParticipantName';
import { ROUND_HIGHLIGHTS } from '@/domain/preferences';
import { usePreference } from '@/hooks/usePreference';
import { NO_FAILURES, useRecordOnce } from '@/features/play/hooks/useRecordOnce';
import { useT } from '@/i18n';
import { useRecommendedTimeoutMs } from '@/ui/feedback/useRecommendedTimeoutMs';
import { roundHighlightText } from '@/features/play/utils/roundHighlightText';
import type { AddedRoundOptions } from './useAddedRound';
import { useAddedRound } from './useAddedRound';

/** A highlight as the banner tells it: its id, which picks the icon, and its sentence. */
export interface ShownHighlight {
  readonly id: RoundHighlightId;
  readonly text: string;
}

/** The highlight on screen, if any, and closing it. */
export interface RoundHighlightModel {
  readonly shown: ShownHighlight | undefined;
  readonly close: () => void;
}

interface Latest {
  readonly highlight: RoundHighlight;
  /** 0-based position in `game.rounds`. */
  readonly round: number;
}

/** Long enough to read a sentence at the table, short enough not to linger over the next round; the phone's accessibility settings may stretch it. */
const SHOWN_MS = 5000;

/**
 * The highlight of a round just added to a running game, for a few seconds or until closed. Opening
 * the game tells nothing; undoing or correcting a round, finishing the game or turning the setting
 * off hides it. While `visible` is false (a round-entry sheet covers the screen) the latest highlight
 * waits, and its time on screen starts once uncovered. A sentence that cannot be told is logged once.
 */
export function useRoundHighlight(game: Game | undefined, visible: boolean, options?: Readonly<AddedRoundOptions>): RoundHighlightModel {
  const tr = useT();
  const name = useParticipantName();
  const [enabled] = usePreference(ROUND_HIGHLIGHTS);
  const added = useAddedRound(game, options);
  const [handled, setHandled] = useState(added);
  const [latest, setLatest] = useState<Latest | undefined>();
  const live = enabled !== 'off' && game?.status === 'running';

  // Adjusted while rendering, once per change of the added round: a new round has its highlight, a
  // correction or an undo clears it, and a rebuilt game with the same rounds leaves a showing one alone.
  if (added !== handled) {
    setHandled(added);
    const highlight = live && added ? latestHighlight(game) : undefined;
    setLatest(game && highlight && { highlight, round: game.rounds.length - 1 });
  }
  if (!live && latest) setLatest(undefined);

  const shownMs = useRecommendedTimeoutMs(SHOWN_MS);
  useEffect(() => {
    if (!latest || !visible) return undefined;
    const timer = setTimeout(() => setLatest(undefined), shownMs);
    return () => clearTimeout(timer);
  }, [latest, visible, shownMs]);

  const sentence = game && latest && roundHighlightText({ tr, game, round: latest.round, highlight: latest.highlight, name });
  useRecordOnce(sentence && !sentence.ok ? [sentence.error] : NO_FAILURES);
  const close = (): void => setLatest(undefined);
  if (!latest || !visible || !sentence?.ok) return { shown: undefined, close };
  return { shown: { id: latest.highlight.id, text: sentence.text }, close };
}
