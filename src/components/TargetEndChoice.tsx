import React from 'react';
import type { TargetEnd } from '@/domain/game/types';
import { useT } from '@/i18n';
import { ChoiceRow } from '@/ui/forms/ChoiceRow';
import { Segmented } from '@/ui/forms/Segmented';

/** What reaching the target does, as chosen, and what choosing another does. */
export interface TargetEndChoiceProps {
  readonly value: TargetEnd;
  readonly onChange: (value: TargetEnd) => void;
  /** Whether the row ends its card. */
  readonly last?: boolean;
}

/** What a total reaching the target does: stop the game, finish the round, or give everyone a last turn; one row of a settings card. */
export function TargetEndChoice({ value, onChange, last = false }: Readonly<TargetEndChoiceProps>): React.JSX.Element {
  const tr = useT();
  const { title, immediate, finishRound, oneMoreRound } = tr.rules.targetEnd;
  return (
    <ChoiceRow title={title} last={last}>
      {/* Stacked: three long labels side by side would be cut at 360 pt and under large text. */}
      <Segmented<TargetEnd>
        label={title}
        stacked
        options={[
          { value: 'immediate', label: immediate },
          { value: 'finishRound', label: finishRound },
          { value: 'oneMoreRound', label: oneMoreRound },
        ]}
        value={value}
        onChange={onChange}
      />
    </ChoiceRow>
  );
}
