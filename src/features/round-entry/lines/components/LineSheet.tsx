import React from 'react';
import { UnavailableSheet } from '@/features/round-entry/components/UnavailableSheet';
import { SeatSheet } from '@/features/round-entry/lines/components/SeatSheet';
import { useLineSheetScreen } from '@/features/round-entry/lines/hooks/useLineSheetScreen';
import type { Game } from '@/domain/game/types';

/** The game whose sheet has lines. */
export interface LineSheetProps {
  readonly game: Game;
}

/** The end-of-game sheet by lines, or why it cannot be filled. */
export function LineSheet({ game }: Readonly<LineSheetProps>): React.JSX.Element {
  const sheet = useLineSheetScreen(game);
  if ('unavailable' in sheet) return <UnavailableSheet reason={sheet.unavailable} onClose={sheet.close} />;

  return <SeatSheet sheet={sheet} />;
}
