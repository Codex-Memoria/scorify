import React from 'react';
import { SeatAvatars } from '@/components/SeatAvatars';
import type { WaitingSeat } from '@/features/round-entry/finishOrder/hooks/useFinishOrderSheetScreen';
import { useTheme } from '@/theme/ThemeProvider';
import { Tappable } from '@/ui/buttons/Tappable';
import { optionFrame } from '@/ui/forms/optionFrame';
import { Body } from '@/ui/typography/Body';

/** The seat still in play, drawn as the button that places it. */
export interface WaitingSeatButtonProps {
  readonly waiting: WaitingSeat;
}

/** A seat still in play: tapping it places it after the seats already placed. */
export function WaitingSeatButton({ waiting }: Readonly<WaitingSeatButtonProps>): React.JSX.Element {
  const th = useTheme();
  return (
    <Tappable
      onPress={waiting.place}
      accessibilityRole="button"
      accessibilityLabel={waiting.a11yLabel}
      style={{
        minHeight: th.size.touch,
        flexDirection: 'row',
        alignItems: 'center',
        gap: th.space.md,
        padding: th.space.md,
        borderRadius: th.radius.card,
        ...optionFrame(th, false).frame,
      }}
    >
      <SeatAvatars seat={waiting.seat} size={th.size.avatarMd} />
      <Body size="lead" weight="bold" style={{ flexShrink: 1 }}>
        {waiting.name}
      </Body>
    </Tappable>
  );
}
