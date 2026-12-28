import React from 'react';
import { DealSheet } from '@/features/round-entry/components/DealSheet';
import { DealVerdict } from '@/features/round-entry/components/DealVerdict';
import { UndoButton } from '@/features/round-entry/components/UndoButton';
import { FormCard } from '@/features/round-entry/components/FormCard';
import { UnavailableSheet } from '@/features/round-entry/components/UnavailableSheet';
import { LogChip } from '@/features/round-entry/components/LogChip';
import { MatchLength } from '@/features/round-entry/match/components/MatchLength';
import { PingPongCounter } from '@/features/round-entry/match/components/PingPongCounter';
import { ServerPicker } from '@/features/round-entry/match/components/ServerPicker';
import { usePingPongSheetScreen } from '@/features/round-entry/match/hooks/usePingPongSheetScreen';
import type { FinishedSet } from '@/features/round-entry/match/utils/pingPongView';
import { useT } from '@/i18n';
import { Column } from '@/ui/layout/Column';
import { Row } from '@/ui/layout/Row';
import { Body } from '@/ui/typography/Body';
import { Title } from '@/ui/typography/Title';

interface SetLogProps {
  readonly sets: readonly FinishedSet[];
}

/** Three segments, each wide enough for « 7 manches » and its translations. */
const LENGTH_PICKER_WIDTH_PT = 240;

/** Ping-pong match sheet: points counted as they are won, service and sets followed, the match saved as a win. */
export default function PingPongSheetScreen(): React.JSX.Element {
  const tr = useT();
  const sheet = usePingPongSheetScreen();
  if ('unavailable' in sheet) return <UnavailableSheet reason={sheet.unavailable} onClose={sheet.close} />;

  return (
    <DealSheet
      onCancel={sheet.exits.cancel}
      onFreeEntry={sheet.exits.freeEntry}
      title={sheet.title}
      validateLabel={sheet.validateLabel}
      canValidate={sheet.canValidate}
      saving={sheet.saving}
      onValidate={sheet.validate}
    >
      <MatchLength
        lengths={sheet.lengths}
        value={sheet.length}
        isStarted={sheet.isStarted}
        width={LENGTH_PICKER_WIDTH_PT}
        labelOf={tr.match.lengthSets}
        onChange={sheet.setLength}
      />
      {sheet.isStarted ? null : <ServerPicker sides={sheet.sides} serverId={sheet.firstServerId} onChoose={sheet.chooseServer} />}
      <Column gap="sm">
        {sheet.sides.map((side) => (
          <PingPongCounter
            key={side.participant.id}
            side={side}
            setsToWin={sheet.setsToWin}
            isOver={sheet.isOver}
            onPoint={() => sheet.scorePoint(side.participant.id)}
          />
        ))}
      </Column>
      <UndoButton label={sheet.undoLabel} onPress={sheet.undoPoint} />
      <DealVerdict text={sheet.status.text} tone={sheet.status.tone} />
      <SetLog sets={sheet.sets} />
    </DealSheet>
  );
}

/** The sets finished so far, each in its winner's colour. */
function SetLog({ sets }: Readonly<SetLogProps>): React.JSX.Element {
  const tr = useT();
  return (
    <FormCard gap="sm">
      <Title size="title">{tr.match.sets}</Title>
      {sets.length > 0 ? (
        <Row wrap gap="sm">
          {sets.map((set, i) => (
            // A set has no identity beyond its place in the match.
            <LogChip key={i} text={set.label} color={set.color} />
          ))}
        </Row>
      ) : null}
      <Body size="small" muted>
        {tr.match.setRule}
      </Body>
    </FormCard>
  );
}
