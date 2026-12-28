import React from 'react';
import { PIN_ROWS } from '@/domain/rulesets/molkky/molkky';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { Pressable } from '@/ui/buttons/Pressable';
import { Column } from '@/ui/layout/Column';
import { Row } from '@/ui/layout/Row';
import { Score } from '@/ui/typography/Score';
import { BOXED_TEXT_SCALE } from '@/theme/scale';

/** The pins tapped as fallen, and whether the pad is locked because the game is over. */
export interface PinPadProps {
  readonly fallenPins: readonly number[];
  readonly disabled: boolean;
  readonly onToggle: (pin: number) => void;
}

interface PinProps {
  readonly pin: number;
  readonly isDown: boolean;
  readonly disabled: boolean;
  readonly onPress: () => void;
}

/** Four pins across the widest row of the set-up still fit a small phone. */
const PIN_SIZE_PT = 56;

/** The twelve pins laid out as they stand at the start, each tapped down or back up. */
export function PinPad({ fallenPins, disabled, onToggle }: Readonly<PinPadProps>): React.JSX.Element {
  return (
    <Column align="center" gap="sm">
      {PIN_ROWS.map((row) => (
        <Row key={row.join('-')} gap="sm">
          {row.map((pin) => (
            <Pin key={pin} pin={pin} isDown={fallenPins.includes(pin)} disabled={disabled} onPress={() => onToggle(pin)} />
          ))}
        </Row>
      ))}
    </Column>
  );
}

function Pin({ pin, isDown, disabled, onPress }: Readonly<PinProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="togglebutton"
      accessibilityLabel={tr.molkky.pin(pin)}
      accessibilityState={{ checked: isDown }}
      style={{
        width: PIN_SIZE_PT,
        height: PIN_SIZE_PT,
        borderRadius: PIN_SIZE_PT / 2,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: th.border.thick,
        borderColor: isDown ? th.colors.selected.bg : th.colors.inputBorder,
        backgroundColor: isDown ? th.colors.selected.bg : th.colors.primaryTintStrong,
        boxShadow: isDown ? undefined : th.shadow.button,
        // A fallen pin lies down.
        transform: isDown ? [{ rotate: '80deg' }] : [],
      }}
    >
      <Score size="title" bold color={isDown ? th.colors.selected.fg : th.colors.text} maxFontSizeMultiplier={BOXED_TEXT_SCALE}>
        {String(pin)}
      </Score>
    </Pressable>
  );
}
