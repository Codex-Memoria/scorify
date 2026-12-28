import React from 'react';
import type { Game } from '@/domain/game/types';
import type { ScoreSheetModel } from '@/features/play/hooks/useScoreSheet';
import { useTheme } from '@/theme/ThemeProvider';
import { Column } from '@/ui/layout/Column';
import type { Tone } from '@/ui/layout/tone';
import type { TourTargetProps } from '@/ui/tour/TourTargetProps';
import { Score } from '@/ui/typography/Score';
import { PlayersInList } from './PlayersInList';

/** The game whose rounds the sheet lists, what `useScoreSheet` made of it, and what the sheet sits on. */
export interface ScoreSheetProps {
  readonly game: Game;
  readonly sheet: ScoreSheetModel;
  /** The page of the game screen, which is dark in some themes, or a card (default), as on the end screen. */
  readonly tone?: Extract<Tone, 'surface' | 'page'>;
  /** Makes the sheet the place the guided tour points at. */
  readonly tourTarget?: TourTargetProps;
}

/** The game's score sheet: its round counter, its seats ranked, one line each, and its rounds folded under them, at every text size. */
export function ScoreSheet({ game, sheet, tone = 'surface', tourTarget }: Readonly<ScoreSheetProps>): React.JSX.Element {
  const th = useTheme();
  const counterInk = tone === 'page' ? th.colors.onBgMuted : th.colors.textMuted;
  return (
    <Column {...tourTarget} gap="sm">
      {/* The only heading line: the selected view or tab already names the sheet. One line, so the counter never breaks mid-word. */}
      {sheet.progress ? (
        <Score size="small" bold color={counterInk} numberOfLines={1} accessibilityLabel={sheet.progress.a11y}>
          {sheet.progress.text}
        </Score>
      ) : null}
      <PlayersInList game={game} sheet={sheet} />
    </Column>
  );
}
