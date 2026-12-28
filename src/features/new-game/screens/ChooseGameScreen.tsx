import React from 'react';
import { GamesList } from '@/components/GamesList';
import { CreateGameChoice } from '@/features/new-game/components/CreateGameChoice';
import { useChooseGameScreen } from '@/features/new-game/hooks/useChooseGameScreen';
import { useT } from '@/i18n';
import { Screen } from '@/ui/layout/Screen';
import { SheetHeader } from '@/ui/layout/SheetHeader';

/** Choose the game to play: the games list, « Tes jeux » first, then a game made from scratch (decision 0021). */
export default function ChooseGameScreen(): React.JSX.Element {
  const tr = useT();
  const { list, choose, createGame, close } = useChooseGameScreen();
  return (
    <Screen tone="surface" header={<SheetHeader title={tr.choose.title} action={tr.common.close} onAction={close} />}>
      <GamesList list={list} onOpen={choose} tone="surface" footer={<CreateGameChoice onPress={createGame} />} />
    </Screen>
  );
}
