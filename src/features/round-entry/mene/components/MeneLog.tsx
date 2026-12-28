import React from 'react';
import { FormCard } from '@/features/round-entry/components/FormCard';
import { LogChip } from '@/features/round-entry/components/LogChip';
import { UndoButton } from '@/features/round-entry/components/UndoButton';
import type { MeneLogItem } from '@/features/round-entry/mene/hooks/useMeneSheetScreen';
import { useT } from '@/i18n';
import { Row } from '@/ui/layout/Row';
import { Title } from '@/ui/typography/Title';

/** The mènes played, and what taking back the last one does. */
export interface MeneLogProps {
  readonly log: readonly MeneLogItem[];
  /** Names what the undo takes back from the last mène. */
  readonly undoLabel: string;
  readonly onUndo: () => void;
}

/** The mènes played as chips in the scoring team's colour, with the undo of the last one. */
export function MeneLog({ log, undoLabel, onUndo }: Readonly<MeneLogProps>): React.JSX.Element {
  const tr = useT();
  return (
    <FormCard gap="sm">
      <Title size="title">{tr.mene.menes}</Title>
      {/* Each mène scores at least one point, so a game to 13 has at most 25: the chips wrap, which a FlatList cannot lay out. */}
      <Row wrap gap="sm">
        {log.map((item) => (
          <LogChip
            key={item.index}
            color={item.participant.color}
            text={`${item.name.slice(0, 1)} +${item.points}`}
            accessibilityLabel={tr.mene.logItem(item.index, item.name, item.points)}
          />
        ))}
      </Row>
      <UndoButton label={undoLabel} onPress={onUndo} />
    </FormCard>
  );
}
