import React from 'react';
import { View } from 'react-native';
import { PALETTE_SIZE } from '@/domain/game/colors';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { Pressable } from '@/ui/buttons/Pressable';
import { Avatar } from '@/ui/display/Avatar';
import { Card } from '@/ui/layout/Card';
import { Column } from '@/ui/layout/Column';
import { Row } from '@/ui/layout/Row';
import { Label } from '@/ui/typography/Label';

/** The player as named so far, their colour, and what choosing another does. */
export interface ColorPickerProps {
  readonly name: string;
  /** A place in the theme's palette (decision 0011). */
  readonly selected: number;
  readonly onChoose: (place: number) => void;
}

interface ColorChoiceProps extends ColorPickerProps {
  readonly place: number;
}

/** Five colours to a row: they fit at every text size. */
const CHOICE_WIDTH = '20%';

const PLACES: readonly number[] = Array.from({ length: PALETTE_SIZE }, (_, place) => place);

/** The palette's colours, five to a row, each drawn as the badge it gives the player. */
export function ColorPicker(props: Readonly<ColorPickerProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();

  return (
    <Column gap="sm">
      <Label color={th.colors.textMuted} aria-hidden>
        {tr.playerEdit.color}
      </Label>
      <Card>
        <Row wrap rowGap="md" padding="lg" accessibilityRole="radiogroup" accessibilityLabel={tr.playerEdit.color}>
          {PLACES.map((place) => (
            <ColorChoice key={place} {...props} place={place} />
          ))}
        </Row>
      </Card>
    </Column>
  );
}

/** One colour, ringed in the text colour once chosen; told by its number, as its tint changes with the theme. */
function ColorChoice({ name, place, selected, onChoose }: Readonly<ColorChoiceProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  const isChosen = place === selected;
  const ringPt = th.border.heavy + th.space.xxs;

  return (
    <Pressable
      onPress={() => onChoose(place)}
      accessibilityRole="radio"
      accessibilityState={{ checked: isChosen }}
      accessibilityLabel={tr.playerEdit.colorA11y(place + 1, PALETTE_SIZE)}
      style={{ width: CHOICE_WIDTH, alignItems: 'center' }}
    >
      <View
        style={{
          padding: th.space.xxs,
          borderRadius: th.size.avatarLg / 2 + ringPt,
          borderWidth: th.border.heavy,
          borderColor: isChosen ? th.colors.text : 'transparent',
        }}
      >
        <Avatar name={name} color={place} size={th.size.avatarLg} />
      </View>
    </Pressable>
  );
}
