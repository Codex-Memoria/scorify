import React from 'react';
import { useTheme } from '@/theme/ThemeProvider';
import { playerColor } from '@/theme/themes';
import { Pressable } from '@/ui/buttons/Pressable';
import { pressShadow } from '@/ui/buttons/pressShadow';
import { Row } from '@/ui/layout/Row';
import { Score } from '@/ui/typography/Score';
import { Title } from '@/ui/typography/Title';

/** The side the button scores for, and what pressing it does. */
export interface ScoreButtonProps {
  readonly label: string;
  /** Beside the label, in the mono face: what the press is worth (« +2 »). */
  readonly detail?: string;
  readonly a11yLabel: string;
  /** The side's colour, which fills the button, or outlines it for a secondary action. */
  readonly color: number;
  /** `outline` is the same button on the card's surface, for what scores less often than a goal; `solid` by default. */
  readonly tone?: 'solid' | 'outline';
  /** How tall the button is: `goal` for what scores most, `side` for what scores less often, `lane` in a counter's row. */
  readonly height: keyof typeof MIN_HEIGHT_PT;
  readonly disabled: boolean;
  readonly onPress: () => void;
}

/** All at least the touch target, so a point is scored without looking. */
const MIN_HEIGHT_PT = { goal: 56, side: 52, lane: 48 } as const;

/** The big button that scores a point or a goal for a side, in the side's colour so it is hit from afar. */
export function ScoreButton({
  label,
  detail,
  a11yLabel,
  color,
  tone = 'solid',
  height,
  disabled,
  onPress,
}: Readonly<ScoreButtonProps>): React.JSX.Element {
  const th = useTheme();
  const band = playerColor(th, color);
  const outlined = tone === 'outline';
  const ink = outlined ? th.colors.text : band.fg;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={a11yLabel}
      style={({ pressed }) => ({
        alignSelf: 'stretch',
        minHeight: MIN_HEIGHT_PT[height],
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: th.radius.card,
        backgroundColor: outlined ? th.colors.surface : band.bg,
        borderWidth: outlined ? th.border.regular : 0,
        borderColor: band.bg,
        ...pressShadow(th.shadow.button, pressed),
        opacity: disabled ? th.opacity.disabled : 1,
      })}
    >
      <Row align="center" gap="sm">
        <Title size={height === 'lane' ? 'titleMedium' : 'titleLarge'} color={ink}>
          {label}
        </Title>
        {detail ? (
          <Score size="title" color={ink}>
            {detail}
          </Score>
        ) : null}
      </Row>
    </Pressable>
  );
}
