import React from 'react';
import { PlayersStep } from '@/features/new-game/components/PlayersStep';
import { RulesStep } from '@/features/new-game/components/RulesStep';
import { TeamsStep } from '@/features/new-game/components/TeamsStep';
import { useNewGameScreen } from '@/features/new-game/hooks/useNewGameScreen';
import { useRouteParam } from '@/hooks/useRouteParam';

/**
 * New game: pick the players (registered or guests), split them into teams for a team game, then set the
 * rules, which a game played before keeps from its last one; a rematch opens on its rules (decision 0044).
 */
export default function NewGameScreen(): React.JSX.Element {
  const params = [useRouteParam('rematch'), useRouteParam('templateId'), useRouteParam('catalogId')];
  // A link to another game reaches the mounted screen: a setup of its own, not the rules and seats of the one before.
  return <NewGameSteps key={params.join('/')} />;
}

function NewGameSteps(): React.JSX.Element {
  const screen = useNewGameScreen();
  if (screen.step === 'rules') return <RulesStep {...screen} />;
  if (screen.step === 'teams') return <TeamsStep {...screen} />;

  return <PlayersStep {...screen} />;
}
