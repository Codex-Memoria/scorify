import React from 'react';
import { View } from 'react-native';
import { useT } from '@/i18n';
import { BOXED_TEXT_SCALE } from '@/theme/scale';
import { useTheme } from '@/theme/ThemeProvider';
import { Body } from '@/ui/typography/Body';
import { trackingOf } from '@/ui/typography/textSize';

/** Whether the badge is the round « D » on an avatar's corner, or the « donne » pill. */
export interface DealerBadgeProps {
  readonly compact?: boolean;
}

// Lettering sized to its badge, not a step of the type scale.
/** The letter in the 14 pt dot. */
const DOT_LETTER_PT = 8;
/** The word in the 18 pt pill. */
const PILL_LETTER_PT = 10;
/** Tucks the compact badge over the avatar's bottom-right edge. */
const CORNER_OVERLAP_PT = { right: -4, bottom: -3 } as const;

/**
 * Small « donne » pill next to the player who deals the round. `compact` is a round « D » that sits
 * on the corner of an avatar, for tight tables.
 */
export function DealerBadge({ compact = false }: Readonly<DealerBadgeProps>): React.JSX.Element {
  return compact ? <CornerBadge /> : <PillBadge />;
}

function CornerBadge(): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  return (
    <View
      accessible
      accessibilityLabel={tr.dealer.a11y}
      style={{
        position: 'absolute',
        ...CORNER_OVERLAP_PT,
        width: th.size.iconSm,
        height: th.size.iconSm,
        borderRadius: th.radius.pill,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: th.colors.hero,
        borderWidth: th.border.regular,
        borderColor: th.colors.surface,
      }}
    >
      <Body size={{ pt: DOT_LETTER_PT }} weight="bold" color={th.colors.onHero} maxFontSizeMultiplier={BOXED_TEXT_SCALE}>
        {tr.dealer.short}
      </Body>
    </View>
  );
}

function PillBadge(): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  return (
    <View
      accessible
      accessibilityLabel={tr.dealer.a11y}
      style={{
        alignSelf: 'center',
        paddingHorizontal: th.space.sm,
        // The word grows with the phone text up to ×2 (decision 0014), and the pill grows with it.
        minHeight: th.size.iconMd,
        borderRadius: th.radius.pill,
        justifyContent: 'center',
        backgroundColor: th.colors.hero,
      }}
    >
      <Body size={{ pt: PILL_LETTER_PT }} weight="bold" color={th.colors.onHero} style={{ letterSpacing: trackingOf(PILL_LETTER_PT, 'wide') }}>
        {tr.dealer.badge}
      </Body>
    </View>
  );
}
