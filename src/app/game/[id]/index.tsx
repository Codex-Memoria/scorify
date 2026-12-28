import React from 'react';
import { traitsOf } from '@/domain/game/calculators';
import { useRouteGame } from '@/hooks/useRouteGame';
import GameScreen from '@/features/play/screens/GameScreen';
import PerPointGameScreen from '@/features/round-entry/perPoint/screens/PerPointGameScreen';

/** A game counted point by point is its counter, which stands for the board a game of turns has; every other game opens on its board. */
export default function GameRoute(): React.JSX.Element {
  const { game } = useRouteGame();
  return game && traitsOf(game.rulesSnapshot).sheetIsScreen ? <PerPointGameScreen /> : <GameScreen />;
}
