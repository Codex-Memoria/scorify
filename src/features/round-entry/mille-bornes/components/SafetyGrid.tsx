import React from 'react';
import { View } from 'react-native';
import type { Safety } from '@/domain/rulesets/mille-bornes/milleBornes';
import { SafetyIcon } from '@/features/round-entry/mille-bornes/components/SafetyIcon';
import type { SafetyCard } from '@/features/round-entry/mille-bornes/hooks/useMilleBornesSheetScreen';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { Pressable } from '@/ui/buttons/Pressable';
import { tintedFrame } from '@/ui/forms/optionFrame';
import { Row } from '@/ui/layout/Row';
import { useTextScale } from '@/ui/layout/useTextScale';
import { Body } from '@/ui/typography/Body';
import { Label } from '@/ui/typography/Label';

/** A side's view of the four safeties, whose they are, and what tapping one does. */
export interface SafetyGridProps {
  readonly sideName: string;
  readonly cards: readonly SafetyCard[];
  readonly onTap: (card: Safety) => void;
}

interface SafetyTileProps {
  readonly sideName: string;
  readonly card: SafetyCard;
  readonly onTap: (card: Safety) => void;
}

/** The four safeties, two by two (one per row from the large text tier): tapped once laid, twice as a coup fourré, a third time back in the deck. */
export function SafetyGrid({ sideName, cards, onTap }: Readonly<SafetyGridProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  return (
    <>
      <Label color={th.colors.textMuted}>{tr.milleBornes.safetiesHint}</Label>
      <Row wrap gap="sm">
        {cards.map((card) => (
          <SafetyTile key={card.card} sideName={sideName} card={card} onTap={onTap} />
        ))}
      </Row>
    </>
  );
}

function SafetyTile({ sideName, card, onTap }: Readonly<SafetyTileProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  const ink = card.isCoupFourre ? th.colors.selected.fg : th.colors.text;
  const label = tr.milleBornes.safetyNames[card.card];
  // From the large tier (decision 0014) two tiles per row leave a name like « Niezniszczalne opony » a column too narrow for its words.
  const isFullWidth = useTextScale() !== 'regular';
  return (
    <Pressable
      onPress={() => onTap(card.card)}
      accessibilityRole="button"
      accessibilityLabel={tr.milleBornes.safetyLabel(label, sideName, card.state)}
      style={{
        flexBasis: isFullWidth ? '100%' : '48%',
        flexGrow: 1,
        minHeight: th.size.control,
        flexDirection: 'row',
        alignItems: 'center',
        gap: th.space.sm,
        paddingVertical: th.space.sm,
        paddingHorizontal: th.space.sm,
        borderRadius: th.radius.control,
        ...tintedFrame(th, card.isMine),
        ...(card.isCoupFourre ? { backgroundColor: th.colors.selected.bg } : null),
        ...(card.isElsewhere ? { borderStyle: 'dashed' } : null),
      }}
    >
      <SafetyIcon card={card.card} color={ink} />
      <View style={{ flex: 1 }}>
        <Body size="small" weight="bold" color={ink}>
          {label}
        </Body>
        <Body size="footnote" color={card.isCoupFourre ? ink : th.colors.textMuted}>
          {card.state}
        </Body>
      </View>
    </Pressable>
  );
}
