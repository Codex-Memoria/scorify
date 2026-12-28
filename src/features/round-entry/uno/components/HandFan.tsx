import React from 'react';
import { View } from 'react-native';
import type { FlipSide, UnoCard, UnoCardValue } from '@/domain/rulesets/uno/uno';
import { useTheme } from '@/theme/ThemeProvider';
import { CardGlyph } from '@/features/round-entry/uno/components/CardGlyph';
import { cardFace } from '@/features/round-entry/uno/utils/cardFace';
import { Tappable } from '@/ui/buttons/Tappable';

/** The cards of a hand, the deck that tells their kind, and what tapping one does. */
export interface HandFanProps {
  readonly cards: readonly UnoCard[];
  readonly deck: readonly UnoCardValue[];
  readonly side?: FlipSide | undefined;
  readonly labelOf: (card: UnoCard) => string;
  readonly onRemove: (index: number) => void;
}

interface FannedCardProps {
  readonly card: UnoCard;
  readonly index: number;
  readonly deck: readonly UnoCardValue[];
  readonly side?: FlipSide | undefined;
  readonly label: string;
  readonly onPress: () => void;
}

/** A card in hand, in the proportions of a printed one. */
const CARD_WIDTH_PT = 44;
const CARD_HEIGHT_PT = 60;
/** A card's printed corner, at this size. */
const CARD_RADIUS_PT = 6;

/** The cards kept in a hand, slightly fanned and each a full touch target; tapping one puts it back. */
export function HandFan({ cards, deck, side, labelOf, onRemove }: Readonly<HandFanProps>): React.JSX.Element {
  const th = useTheme();
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: th.space.sm }}>
      {cards.map((card, i) => (
        // A hand can hold the same card twice: its place tells them apart.
        <FannedCard key={i} card={card} index={i} deck={deck} side={side} label={labelOf(card)} onPress={() => onRemove(i)} />
      ))}
    </View>
  );
}

function FannedCard({ card, index, deck, side, label, onPress }: Readonly<FannedCardProps>): React.JSX.Element {
  const th = useTheme();
  const face = cardFace(th, { card, kind: deck.find((d) => d.card === card)?.kind ?? 'number' }, side);
  return (
    <Tappable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={{
        width: CARD_WIDTH_PT,
        height: CARD_HEIGHT_PT,
        marginLeft: th.space.xs,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: CARD_RADIUS_PT,
        borderWidth: 1.5,
        borderColor: face.border ?? face.ink,
        backgroundColor: face.bg,
        boxShadow: th.shadow.button,
        transform: [{ rotate: `${index % 2 ? 4 : -4}deg` }],
      }}
    >
      <CardGlyph card={card} size={17} color={face.ink} />
    </Tappable>
  );
}
