import { useState } from 'react';
import type { Game } from '@/domain/game/types';
import { REOPENED_PARAM, parseReopenedReason, reopenedMessage } from '@/utils/reopened';
import { useRouteParam } from '@/hooks/useRouteParam';
import { useT } from '@/i18n';

/** What the banner says of a game that plays on again. */
export interface ReopenedNoticeText {
  readonly title: string;
  readonly message: string;
}

/** The banner of a game the end screen sent back to its board, and taking it down. */
export interface ReopenedNoticeModel {
  /** None when the game was not reopened, or once the player moved on. */
  readonly shown: ReopenedNoticeText | undefined;
  readonly dismiss: () => void;
}

/**
 * Why the game plays on, when the end screen sent the player back to it after a correction undid its
 * end (the reason comes in the route). It has no timer: it stays until `dismiss`, which the
 * screen calls on the player's next action.
 */
export function useReopenedNotice(game: Game | undefined): ReopenedNoticeModel {
  const tr = useT();
  const reason = parseReopenedReason(useRouteParam(REOPENED_PARAM));
  const [dismissed, setDismissed] = useState(false);
  const dismiss = (): void => setDismissed(true);
  if (!game || !reason || dismissed) return { shown: undefined, dismiss };
  return { shown: { title: tr.end.reopenedTitle, message: reopenedMessage(tr, reason, game.rulesSnapshot.targetScore) }, dismiss };
}
