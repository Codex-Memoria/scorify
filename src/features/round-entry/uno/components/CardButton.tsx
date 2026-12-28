import React from 'react';
import type { FlipSide, UnoCardValue } from '@/domain/rulesets/uno/uno';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { Pressable } from '@/ui/buttons/Pressable';
import { pressShadow } from '@/ui/buttons/pressShadow';
import { Body } from '@/ui/typography/Body';
import { CardGlyph } from '@/features/round-entry/uno/components/CardGlyph';
import { cardFace } from '@/features/round-entry/uno/utils/cardFace';
import { BOXED_TEXT_SCALE } from '@/theme/scale';

/** The card of the deck the button adds, its label, and the Uno Flip side in play. */
export interface CardButtonProps {
  readonly value: UnoCardValue;
  readonly label: string;
  readonly side?: FlipSide | undefined;
  readonly onPress: () => void;
}

/** Taller than wide, as the printed cards are, with room for an action's points under its glyph. */
const CARD_HEIGHT_PT = 72;
/** A card's printed corner. */
const CARD_RADIUS_PT = 9;

/** A card of the deck to add to a hand: numbers big, actions and wild cards with their points. */
export function CardButton({ value, label, side, onPress }: Readonly<CardButtonProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  const face = cardFace(th, value, side);
  const isNumber = value.kind === 'number';
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => ({
        flex: 1,
        height: CARD_HEIGHT_PT,
        gap: th.space.xs,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: CARD_RADIUS_PT,
        borderWidth: isNumber && !side ? 1 : 2,
        borderColor: face.border ?? face.ink,
        backgroundColor: face.bg,
        ...pressShadow(th.shadow.button, pressed),
      })}
    >
      <CardGlyph card={value.card} size={isNumber ? 30 : 22} color={face.ink} />
      {isNumber ? null : (
        <Body size="caption" color={face.sub} maxFontSizeMultiplier={BOXED_TEXT_SCALE}>
          {tr.uno.points(value.points)}
        </Body>
      )}
    </Pressable>
  );
}
