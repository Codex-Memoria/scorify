import React from 'react';
import type { ParticipantId } from '@/domain/game/ids';
import { FormCard } from '@/features/round-entry/components/FormCard';
import type { PingPongSide } from '@/features/round-entry/match/utils/pingPongView';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { Pressable } from '@/ui/buttons/Pressable';
import { optionFrame } from '@/ui/forms/optionFrame';
import { StackingRow } from '@/ui/layout/StackingRow';
import { useTextScale } from '@/ui/layout/useTextScale';
import { Body } from '@/ui/typography/Body';

/** The two sides, the one serving first, and what choosing one does. */
export interface ServerPickerProps {
  readonly sides: readonly PingPongSide[];
  readonly serverId: ParticipantId;
  readonly onChoose: (sideId: ParticipantId) => void;
}

interface ServerOptionProps {
  readonly side: PingPongSide;
  readonly isChosen: boolean;
  readonly onPress: () => void;
}

/** Who serves first, picked before the first point. */
export function ServerPicker({ sides, serverId, onChoose }: Readonly<ServerPickerProps>): React.JSX.Element {
  const tr = useT();
  return (
    <FormCard gap="sm">
      <Body size="body" weight="bold">
        {tr.match.chooseServer}
      </Body>
      <StackingRow accessibilityRole="radiogroup" accessibilityLabel={tr.match.chooseServer} gap="sm">
        {sides.map((side) => (
          <ServerOption
            key={side.participant.id}
            side={side}
            isChosen={side.participant.id === serverId}
            onPress={() => onChoose(side.participant.id)}
          />
        ))}
      </StackingRow>
    </FormCard>
  );
}

function ServerOption({ side, isChosen, onPress }: Readonly<ServerOptionProps>): React.JSX.Element {
  const th = useTheme();
  const look = optionFrame(th, isChosen);
  const isStacked = useTextScale() === 'largest';
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ checked: isChosen }}
      style={{
        flex: isStacked ? undefined : 1,
        minHeight: th.size.touch,
        alignItems: 'center',
        justifyContent: 'center',
        padding: th.space.sm,
        borderRadius: th.radius.control,
        ...look.frame,
      }}
    >
      <Body weight="bold" color={look.ink} style={{ textAlign: 'center' }}>
        {side.name}
      </Body>
    </Pressable>
  );
}
