import React from 'react';
import { useTheme } from '@/theme/ThemeProvider';
import type { TextSize } from '@/theme/scale';
import type { Tone } from '@/ui/layout/tone';
import type { BodyWeight } from '@/ui/typography/Body';
import { Body } from '@/ui/typography/Body';
import { pointsOf } from '@/ui/typography/textSize';
import { Pressable } from './Pressable';

/** A text link's label, action and look. */
export interface TextLinkProps {
  readonly label: string;
  readonly onPress: () => void;
  readonly size?: TextSize;
  readonly weight?: BodyWeight;
  /** On the page background it takes the page's text colour, underlined to read as a link there; on the header band, the band's ink; `warning` is on a warning banner; `danger` deletes. */
  readonly tone?: Extract<Tone, 'surface' | 'page' | 'hero'> | 'warning' | 'danger';
  /** What a screen reader says when the label alone leaves out what the action is about, such as which player. */
  readonly accessibilityLabel?: string;
}

/** An action written as a line of text, with a target of the touch size around it. */
export function TextLink({
  label,
  onPress,
  size = 'body',
  weight = 'bold',
  tone = 'surface',
  accessibilityLabel,
}: Readonly<TextLinkProps>): React.JSX.Element {
  const th = useTheme();
  const onPage = tone === 'page';
  const { colors } = th;
  const ink = { surface: colors.accent, page: colors.onBg, hero: colors.onHero, warning: colors.warningText, danger: colors.danger }[tone];
  // A line is at least `size` tall, so this slop above and below always makes up the touch size.
  const slop = Math.max(0, (th.size.touch - pointsOf(th, size)) / 2);
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      hitSlop={{ top: slop, bottom: slop, left: th.space.sm, right: th.space.sm }}
      style={({ pressed }) => ({ opacity: pressed ? th.opacity.pressed : 1 })}
    >
      <Body size={size} weight={weight} color={ink} style={onPage ? { textDecorationLine: 'underline' } : undefined}>
        {label}
      </Body>
    </Pressable>
  );
}
