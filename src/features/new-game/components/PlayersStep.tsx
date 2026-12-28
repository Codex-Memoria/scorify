import React from 'react';
import type { NewGameScreenModel } from '@/features/new-game/hooks/useNewGameScreen';
import type { TableModel } from '@/features/new-game/hooks/useNewGameTable';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { Body } from '@/ui/typography/Body';
import { Column } from '@/ui/layout/Column';
import { Label } from '@/ui/typography/Label';
import { Row } from '@/ui/layout/Row';
import { Score } from '@/ui/typography/Score';
import { AddPersonForm } from './AddPersonForm';
import { NewGameHero } from './NewGameHero';
import { SeatPicker } from './SeatPicker';
import { StepPage } from './StepPage';

/** The game being set up: who sits at its table, and what the main and back buttons do. */
export type PlayersStepProps = Pick<
  NewGameScreenModel,
  'rules' | 'gameName' | 'isFromTemplate' | 'isRematch' | 'showsRules' | 'table' | 'button' | 'back' | 'backLabel' | 'openRules'
>;

interface TableSeatsProps {
  readonly table: TableModel;
}

/** The first step of a new game: who sits at the table. */
export function PlayersStep(props: Readonly<PlayersStepProps>): React.JSX.Element {
  const { table, button, openRules } = props;
  return (
    <StepPage button={button} onOpenRules={openRules}>
      <NewGameHero {...props} />
      <Column paddingX="xl" paddingTop="lg">
        <TableSeats table={table} />
      </Column>
    </StepPage>
  );
}

/** Who sits at the table, the form to add someone, and what keeps the game from starting. */
function TableSeats({ table }: Readonly<TableSeatsProps>): React.JSX.Element {
  const { seats, draftName, asGuest, people, togglePerson, removeGuest, openAdd, setDraftName, chooseGuest, addPerson, hint } = table;
  const th = useTheme();
  const tr = useT();
  return (
    <Column gap="md">
      <Row justify="space-between">
        <Label>{tr.newGame.players}</Label>
        <Body size="small" color={th.colors.onBgMuted}>
          <Score size="small" color={th.colors.onBgMuted}>
            {seats.length}
          </Score>
          {tr.newGame.atTable}
        </Body>
      </Row>
      <SeatPicker people={people} seats={seats} onToggle={togglePerson} onRemoveGuest={removeGuest} onAdd={openAdd} />
      {draftName !== null ? (
        <AddPersonForm name={draftName} asGuest={asGuest} onChangeName={setDraftName} onChangeAsGuest={chooseGuest} onSubmit={addPerson} />
      ) : null}
      <Body size="footnote" color={th.colors.onBgMuted}>
        {hint}
      </Body>
    </Column>
  );
}
