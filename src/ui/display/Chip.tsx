import React from 'react';
import { View } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import type { PlayerColor, Theme } from '@/theme/theme.types';
import type { Tone } from '@/ui/layout/tone';
import type { BodyWeight } from '@/ui/typography/Body';
import { Body } from '@/ui/typography/Body';

/** A chip's text; `strong` emphasises it, as the win condition of a game. */
export interface ChipProps {
  readonly label: string;
  readonly strong?: boolean;
  /** `hero` sits on the dark header band, a little taller, in the band's own colours. */
  readonly tone?: Extract<Tone, 'surface' | 'hero'>;
  /** A fill and an ink that carry a meaning of their own, such as a rarity, over those of the chip's place. */
  readonly colors?: PlayerColor;
}

interface ChipLook {
  readonly bg: string;
  readonly fg: string;
  readonly weight: BodyWeight;
  readonly minHeight: number;
}

/** A small pill that tags a rule or a property; it grows with its text. */
export function Chip({ label, strong = false, tone = 'surface', colors }: Readonly<ChipProps>): React.JSX.Element {
  const th = useTheme();
  const look = { ...chipLook(th, { tone, strong }), ...colors };
  return (
    <View
      style={{
        minHeight: look.minHeight,
        // Beside nothing else, a long rule wraps inside its card rather than running past it.
        flexShrink: 1,
        paddingHorizontal: th.space.md,
        borderRadius: th.radius.pill,
        backgroundColor: look.bg,
        justifyContent: 'center',
      }}
    >
      <Body size="footnote" weight={look.weight} color={look.fg}>
        {label}
      </Body>
    </View>
  );
}

function chipLook(th: Theme, { tone, strong }: Readonly<Pick<ChipProps, 'tone' | 'strong'>>): ChipLook {
  const { colors, size } = th;
  if (tone === 'hero') {
    return strong
      ? { bg: colors.heroStrongChip.bg, fg: colors.heroStrongChip.fg, weight: 'bold', minHeight: size.pill }
      : { bg: colors.heroSoft, fg: colors.heroSegText, weight: 'semi', minHeight: size.pill };
  }
  return strong
    ? { bg: colors.strongChip.bg, fg: colors.strongChip.fg, weight: 'medium', minHeight: size.pillSm }
    : { bg: colors.chipBg, fg: colors.chipText, weight: 'medium', minHeight: size.pillSm };
}
