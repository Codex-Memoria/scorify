import React from 'react';
import Svg, { Circle, Path } from 'react-native-svg';
import type { LucideIcon } from 'lucide-react-native';
import { ArrowLeftRight, Ban, RefreshCcw, Sparkles } from 'lucide-react-native';
import type { UnoAction, UnoCard } from '@/domain/rulesets/uno/uno';
import { Row } from '@/ui/layout/Row';
import { Score } from '@/ui/typography/Score';
import { Title } from '@/ui/typography/Title';
import { BOXED_TEXT_SCALE } from '@/theme/scale';

/** The card to draw, at what size and in what ink. */
export interface CardGlyphProps {
  readonly card: UnoCard;
  /** The digit's size in points; the other glyphs are drawn in proportion. */
  readonly size: number;
  readonly color: string;
}

interface WheelProps {
  readonly size: number;
}

interface WildGlyphProps {
  readonly size: number;
  readonly draw: string | undefined;
  readonly color: string;
}

// The four colours of a wild card's wheel, as printed on the cards, in every theme.
const WHEEL_RED = '#B23A2E';
const WHEEL_BLUE = '#3F73C4';
const WHEEL_YELLOW = '#E9B44C';
const WHEEL_GREEN = '#2E7A4D';
const WHEEL_RIM = '#FFFFFF';

const DRAWS: Partial<Record<UnoCard, string>> = { drawTwo: '+2', drawOne: '+1', drawFive: '+5', wildDrawFour: '+4', wildDrawTwo: '+2' };
const WILDS: readonly UnoCard[] = ['wild', 'wildDrawFour', 'wildDrawTwo', 'wildDrawColor'];
/** The symbols of the actions without a draw; the skips show the ban sign. */
const ACTION_ICONS: Partial<Record<UnoAction, LucideIcon>> = { reverse: ArrowLeftRight, flip: RefreshCcw, bonus: Sparkles };

/** What a card face shows: its digit, a draw count, the symbol of its action, or the wild wheel. */
export function CardGlyph({ card, size, color }: Readonly<CardGlyphProps>): React.JSX.Element {
  if (typeof card === 'number') {
    return (
      <Title size={{ pt: size }} color={color} maxFontSizeMultiplier={BOXED_TEXT_SCALE}>
        {String(card)}
      </Title>
    );
  }
  const draw = DRAWS[card];
  if (WILDS.includes(card)) return <WildGlyph size={size} draw={draw} color={color} />;
  if (draw) {
    return (
      <Score size={{ pt: size * 0.7 }} bold color={color} maxFontSizeMultiplier={BOXED_TEXT_SCALE}>
        {draw}
      </Score>
    );
  }
  const Icon = ACTION_ICONS[card] ?? Ban;
  return <Icon size={size * 0.8} color={color} strokeWidth={2.4} />;
}

function WildGlyph({ size, draw, color }: Readonly<WildGlyphProps>): React.JSX.Element {
  return (
    <Row align="center" gap="xxs">
      <Wheel size={size * 0.8} />
      {draw ? (
        <Score size={{ pt: size * 0.55 }} bold color={color} maxFontSizeMultiplier={BOXED_TEXT_SCALE}>
          {draw}
        </Score>
      ) : null}
    </Row>
  );
}

function Wheel({ size }: Readonly<WheelProps>): React.JSX.Element {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M12 12V2.5A9.5 9.5 0 0 1 21.5 12z" fill={WHEEL_RED} />
      <Path d="M12 12h9.5A9.5 9.5 0 0 1 12 21.5z" fill={WHEEL_BLUE} />
      <Path d="M12 12v9.5A9.5 9.5 0 0 1 2.5 12z" fill={WHEEL_YELLOW} />
      <Path d="M12 12H2.5A9.5 9.5 0 0 1 12 2.5z" fill={WHEEL_GREEN} />
      <Circle cx="12" cy="12" r="9.5" fill="none" stroke={WHEEL_RIM} strokeWidth={1.5} />
    </Svg>
  );
}
