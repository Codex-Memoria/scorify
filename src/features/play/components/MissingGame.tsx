import React from 'react';
import { useT } from '@/i18n';
import { Column } from '@/ui/layout/Column';
import { Screen } from '@/ui/layout/Screen';
import { Body } from '@/ui/typography/Body';

/** What a game's screen shows once the game is deleted. */
export function MissingGame(): React.JSX.Element {
  const tr = useT();
  return (
    <Screen>
      <Column flex={1} align="center" justify="center">
        <Body tone="page">{tr.game.missing}</Body>
      </Column>
    </Screen>
  );
}
