import React from 'react';
import { View } from 'react-native';
import Animated from 'react-native-reanimated';
import type { CoinSide } from '@/domain/game/whoStarts';
import type { CoinFlightStyle } from '@/features/play/hooks/useWhoStartsScreen';
import type { CoinVerdict, VerdictTone } from '@/features/play/utils/whoStartsLabels';
import { sideName } from '@/features/play/utils/whoStartsLabels';
import { Verdict } from '@/components/Verdict';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import type { Theme } from '@/theme/theme.types';
import { blend } from '@/theme/color';
import { Pressable } from '@/ui/buttons/Pressable';
import { FELT, ON_FELT } from '@/ui/feltColors';
import { optionFrame } from '@/ui/forms/optionFrame';
import { Body } from '@/ui/typography/Body';
import { Card } from '@/ui/layout/Card';
import { Row } from '@/ui/layout/Row';
import { Title } from '@/ui/typography/Title';
import { BOXED_TEXT_SCALE } from '@/theme/scale';

/** The coin, its last result, the side called and the toss under way. */
export interface CoinTossCardProps {
  readonly coin: CoinSide | undefined;
  readonly call: CoinSide | undefined;
  readonly busy: boolean;
  readonly verdict: CoinVerdict;
  readonly coinStyle: CoinFlightStyle;
  readonly onToss: () => void;
  readonly onCall: (side: CoinSide) => void;
}

type CoinTableProps = Pick<CoinTossCardProps, 'coin' | 'call' | 'busy' | 'coinStyle' | 'onToss'>;

interface CallOptionProps {
  readonly side: CoinSide;
  readonly checked: boolean;
  readonly onPress: () => void;
}

const COIN_SIDES: readonly CoinSide[] = ['heads', 'tails'];
/** The coin's diameter and rim, drawn on the felt. */
const COIN_SIZE_PT = 132;
const COIN_RIM_PT = 6;
/** How far the rim darkens towards the text colour, to stand off the coin's face. */
const COIN_RIM_SHADE = 0.25;
/** The felt's height: the coin rests low on it and its arc goes a little past the top edge. */
const TABLE_HEIGHT_PT = 260;

/** The coin toss: the felt and its coin, the verdict, and the side the player calls. */
export function CoinTossCard({ coin, call, busy, verdict, coinStyle, onToss, onCall }: Readonly<CoinTossCardProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  return (
    <Card style={{ gap: th.space.md, padding: th.space.lg }}>
      <Title size="titleMedium" accessibilityRole="header">
        {tr.whoStarts.modeCoin}
      </Title>
      <CoinTable coin={coin} call={call} busy={busy} coinStyle={coinStyle} onToss={onToss} />
      <Verdict text={verdict.text} color={verdictColor(th, verdict.tone)} />
      <Body size="body" weight="bold">
        {tr.whoStarts.call}
      </Body>
      <Row accessibilityRole="radiogroup" accessibilityLabel={tr.whoStarts.call} gap="sm">
        {COIN_SIDES.map((side) => (
          <CallOption key={side} side={side} checked={call === side} onPress={() => onCall(side)} />
        ))}
      </Row>
      <Body size="footnote" muted>
        {tr.whoStarts.callNote}
      </Body>
    </Card>
  );
}

/** The felt and the coin on it, which shows the side it fell on, else the side called, else heads, and no face while it flies. */
function CoinTable({ coin, call, busy, coinStyle, onToss }: Readonly<CoinTableProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  // Hidden from screen readers and from keyboard focus: the footer button tosses the coin too, and one control is enough.
  return (
    <View
      aria-hidden
      style={{
        height: TABLE_HEIGHT_PT,
        alignItems: 'center',
        justifyContent: 'flex-end',
        paddingBottom: th.space.xxxl,
        borderRadius: th.radius.card,
        backgroundColor: FELT,
      }}
    >
      {!coin && !busy ? (
        <Body size="small" color={ON_FELT} style={{ position: 'absolute', top: th.space.lg }} maxFontSizeMultiplier={BOXED_TEXT_SCALE}>
          {tr.whoStarts.tapCoin}
        </Body>
      ) : null}
      <Pressable onPress={onToss} disabled={busy} accessible={false} focusable={false}>
        <Animated.View
          style={[
            {
              width: COIN_SIZE_PT,
              height: COIN_SIZE_PT,
              borderRadius: COIN_SIZE_PT / 2,
              alignItems: 'center',
              justifyContent: 'center',
              borderWidth: COIN_RIM_PT,
              borderColor: blend(th.colors.primary, th.colors.text, COIN_RIM_SHADE),
              backgroundColor: th.colors.primary,
              boxShadow: th.shadow.raised,
            },
            coinStyle,
          ]}
        >
          <Title size="heading" color={th.colors.onPrimary} maxFontSizeMultiplier={BOXED_TEXT_SCALE}>
            {busy ? '' : sideName(tr, coin ?? call ?? 'heads')}
          </Title>
        </Animated.View>
      </Pressable>
    </View>
  );
}

function verdictColor(th: Theme, tone: VerdictTone): string {
  if (tone === 'won') return th.colors.successText;
  if (tone === 'lost') return th.colors.danger;
  return th.colors.text;
}

function CallOption({ side, checked, onPress }: Readonly<CallOptionProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  const look = optionFrame(th, checked);
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ checked }}
      style={{
        flex: 1,
        minHeight: th.size.control,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: th.radius.control,
        ...look.frame,
      }}
    >
      <Body weight="bold" color={look.ink}>
        {sideName(tr, side)}
      </Body>
    </Pressable>
  );
}
