import React from 'react';
import type { TarotOudler } from '@/domain/rulesets/tarot/tarot';
import { OUDLERS } from '@/domain/rulesets/tarot/tarot';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { Pressable } from '@/ui/buttons/Pressable';
import { Row } from '@/ui/layout/Row';
import { Body } from '@/ui/typography/Body';
import { Title } from '@/ui/typography/Title';
import { BOXED_TEXT_SCALE } from '@/theme/scale';

/** The oudlers the attack holds, and what turning one over does. */
export interface OudlerCardsProps {
  readonly held: ReadonlySet<TarotOudler>;
  readonly onToggle: (oudler: TarotOudler) => void;
}

interface OudlerCardProps {
  readonly oudler: TarotOudler;
  readonly isOn: boolean;
  readonly onToggle: (oudler: TarotOudler) => void;
}

const OUDLER_MARKS: Record<TarotOudler, string> = { petit: '1', vingtEtUn: '21', excuse: '★' };
/** A playing card drawn at a tarot card's 5 : 7, its corners and the lift of a card turned face up. */
const CARD = { width: 84, height: 118, radius: 10, lift: -4 } as const;
/** The mark drawn on a card, sized to the card: « 21 » a little smaller than « 1 » or « ★ » to fit it. */
const MARK_PT = { short: 38, long: 34 } as const;

/** The three oudlers as cards, turned face up when the attack holds them. */
export function OudlerCards({ held, onToggle }: Readonly<OudlerCardsProps>): React.JSX.Element {
  return (
    <Row justify="center" gap="md" paddingTop="xs">
      {OUDLERS.map((o) => (
        <OudlerCard key={o} oudler={o} isOn={held.has(o)} onToggle={onToggle} />
      ))}
    </Row>
  );
}

function OudlerCard({ oudler, isOn, onToggle }: Readonly<OudlerCardProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  const label = tr.tarot.oudlerNames[oudler];
  const mark = OUDLER_MARKS[oudler];
  return (
    <Pressable
      onPress={() => onToggle(oudler)}
      accessibilityRole="switch"
      accessibilityLabel={tr.tarot.oudlerIn(label)}
      accessibilityState={{ checked: isOn }}
      style={{
        width: CARD.width,
        height: CARD.height,
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: th.space.md,
        borderRadius: CARD.radius,
        borderWidth: isOn ? 2 : 1.5,
        borderStyle: isOn ? 'solid' : 'dashed',
        borderColor: isOn ? th.colors.text : th.colors.textMuted,
        backgroundColor: isOn ? th.colors.surface : th.colors.surfaceAlt,
        boxShadow: isOn ? th.shadow.button : undefined,
        transform: isOn ? [{ translateY: CARD.lift }, { rotate: '-2deg' }] : [],
      }}
    >
      <Title
        size={{ pt: mark.length > 1 ? MARK_PT.long : MARK_PT.short }}
        color={isOn ? th.colors.accent : th.colors.textMuted}
        maxFontSizeMultiplier={BOXED_TEXT_SCALE}
      >
        {mark}
      </Title>
      <Body size="footnote" weight="bold" color={isOn ? th.colors.text : th.colors.textMuted} maxFontSizeMultiplier={BOXED_TEXT_SCALE}>
        {label}
      </Body>
    </Pressable>
  );
}
