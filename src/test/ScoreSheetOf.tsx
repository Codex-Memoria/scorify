import React from 'react';
import type { Game } from '@/domain/game/types';
import type { ScoreSheetProps } from '@/features/play/components/ScoreSheet';
import { ScoreSheet } from '@/features/play/components/ScoreSheet';
import { useScoreSheet } from '@/features/play/hooks/useScoreSheet';

/** What a test sets on the sheet: the game, whether its rounds offer a menu, and the ink the counter is written in. */
export interface ScoreSheetOfProps {
  readonly game: Game;
  readonly readOnly?: boolean;
  readonly tone?: ScoreSheetProps['tone'];
}

/** The sheet of `game` as the game screen draws it, its model from the screen's hook. */
export function ScoreSheetOf({ game, readOnly, tone = 'surface' }: Readonly<ScoreSheetOfProps>): React.JSX.Element | null {
  const sheet = useScoreSheet(game, readOnly);

  return sheet ? <ScoreSheet game={game} sheet={sheet} tone={tone} /> : null;
}
