import React from 'react';
import { View } from 'react-native';
import { DealSheet } from '@/features/round-entry/components/DealSheet';
import { DealVerdict } from '@/features/round-entry/components/DealVerdict';
import { FormCard } from '@/features/round-entry/components/FormCard';
import { SeatAvatars } from '@/components/SeatAvatars';
import { UnavailableSheet } from '@/features/round-entry/components/UnavailableSheet';
import type { WinnerOption } from '@/features/round-entry/wins/hooks/useWinsSheetScreen';
import { useWinsSheetScreen } from '@/features/round-entry/wins/hooks/useWinsSheetScreen';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { Pressable } from '@/ui/buttons/Pressable';
import { optionFrame } from '@/ui/forms/optionFrame';
import { Column } from '@/ui/layout/Column';
import { Row } from '@/ui/layout/Row';
import { useTextScale } from '@/ui/layout/useTextScale';
import { Body } from '@/ui/typography/Body';
import { Score } from '@/ui/typography/Score';
import { Title } from '@/ui/typography/Title';

interface WinnerChoiceProps {
  readonly option: WinnerOption;
  readonly onPress: () => void;
}

interface OptionPartProps {
  readonly option: WinnerOption;
  readonly ink: string | undefined;
}

/** Room for the avatar and two lines of text, so every row keeps the same height. */
const ROW_MIN_HEIGHT_PT = 64;
/** Holds a two-digit win count at the `heading` size, so the counts line up down the card. */
const WINS_WIDTH_PT = 44;

/** Win counter for games without points: the round's winner in, a win for them out. */
export default function WinsSheetScreen(): React.JSX.Element {
  const tr = useT();
  const sheet = useWinsSheetScreen();
  if ('unavailable' in sheet) return <UnavailableSheet reason={sheet.unavailable} onClose={sheet.close} />;

  return (
    <DealSheet
      onCancel={sheet.exits.cancel}
      onFreeEntry={sheet.exits.freeEntry}
      title={sheet.title}
      validateLabel={tr.wins.validate}
      canValidate={sheet.hasWinner}
      saving={sheet.saving}
      onValidate={sheet.validate}
    >
      <Body size="body" tone="page" muted>
        {tr.wins.hint}
      </Body>
      <FormCard gap="sm">
        <Title size="titleMedium" accessibilityRole="header">
          {tr.wins.who}
        </Title>
        {/* Mapped, not a FlatList: a list nested in DealSheet's ScrollView would not virtualize. */}
        <Column accessibilityRole="radiogroup" accessibilityLabel={tr.wins.who} gap="sm">
          {sheet.options.map((option) => (
            <WinnerChoice key={option.seat.id} option={option} onPress={() => sheet.toggleWinner(option.seat.id)} />
          ))}
        </Column>
      </FormCard>
      <DealVerdict text={sheet.verdict} tone={sheet.hasWinner ? 'plain' : 'muted'} />
    </DealSheet>
  );
}

/** A player to pick as the round's winner, with their wins as they would stand. */
function WinnerChoice({ option, onPress }: Readonly<WinnerChoiceProps>): React.JSX.Element {
  const th = useTheme();
  const look = optionFrame(th, option.isWinner);
  // Between a team's avatars and the wins, the largest text leaves a name a few letters' width (decision 0014).
  const isStacked = useTextScale() === 'largest';
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityLabel={option.a11yLabel}
      accessibilityState={{ checked: option.isWinner }}
      style={{
        minHeight: ROW_MIN_HEIGHT_PT,
        ...(isStacked ? { gap: th.space.sm } : { flexDirection: 'row', alignItems: 'center', gap: th.space.md }),
        paddingVertical: th.space.md,
        paddingHorizontal: th.space.md,
        borderRadius: th.radius.card,
        ...look.frame,
      }}
    >
      <Row align="center" gap="md" style={{ flexGrow: 1, flexShrink: 1 }}>
        <SeatAvatars seat={option.seat} size={th.size.avatarMd} />
        {isStacked ? null : <WinnerName option={option} ink={look.ink} />}
        <WinsTally option={option} ink={look.ink} />
      </Row>
      {isStacked ? <WinnerName option={option} ink={look.ink} /> : null}
    </Pressable>
  );
}

/** The player's name, whole, over what their wins are. */
function WinnerName({ option, ink }: Readonly<OptionPartProps>): React.JSX.Element {
  return (
    <Column style={{ flexShrink: 1 }}>
      <Body size="lead" weight="bold" color={ink}>
        {option.name}
      </Body>
      <Body size="small" muted color={ink}>
        {option.detail}
      </Body>
    </Column>
  );
}

/** The wins the player would have, at the end of the row, with the round's one marked. */
function WinsTally({ option, ink }: Readonly<OptionPartProps>): React.JSX.Element {
  return (
    <Row align="center" gap="md" style={{ marginLeft: 'auto' }}>
      {option.isWinner ? <WinBadge /> : null}
      <Score size="heading" color={ink} style={{ minWidth: WINS_WIDTH_PT, textAlign: 'right' }}>
        {String(option.winsAfter)}
      </Score>
    </Row>
  );
}

/** The badge of the chosen winner, in the chosen fill's colours swapped so it shows on the fill it sits on. */
function WinBadge(): React.JSX.Element {
  const th = useTheme();
  const { bg, fg } = th.colors.selected;
  return (
    <View style={{ paddingVertical: th.space.xs, paddingHorizontal: th.space.md, borderRadius: th.radius.pill, backgroundColor: fg }}>
      <Body size="small" weight="bold" color={bg}>
        +1
      </Body>
    </View>
  );
}
