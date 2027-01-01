import React, { useEffect } from 'react';
import { ChevronDown, Delete, Keyboard } from 'lucide-react-native';
import type { ViewStyle } from 'react-native';
import { BackHandler, useWindowDimensions, View } from 'react-native';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { Row } from '@/ui/layout/Row';
import { useBottomInset } from '@/ui/layout/useBottomInset';
import { Score } from '@/ui/typography/Score';
import type { NumberEntry } from './NumberEntryProvider';
import { useNumberEntryControl } from './NumberEntryProvider';
import type { NumberKey } from './numberKeys';
import { NumberKeyFace } from './NumberKeyFace';
import { numberPadLayoutOf } from './numberPadLayout';
import { SubmitKey } from './SubmitKey';

/** The field typed in. */
export interface NumberPadProps {
  readonly entry: NumberEntry;
}

interface KeysProps extends NumberPadProps {
  readonly keyHeightPt: number;
}

interface ToolKeyProps {
  readonly style: ViewStyle;
}

interface EntryKeyProps extends ToolKeyProps {
  readonly entry: NumberEntry;
}

interface CharacterKeyProps extends EntryKeyProps {
  readonly value: Exclude<NumberKey, 'erase'>;
}

type Digit = Exclude<CharacterKeyProps['value'], 'sign'>;

const PHONE_ROWS: readonly (readonly Digit[])[] = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
];
/** Every key's width before it takes its share of the row: wider than its borders, below which the layout would widen it on its own. */
const KEY_BASIS_PT = 8;
/** The digits grow with the phone's text up to the double Apple asks for, and their keys with them. */
const MAX_DIGIT_SCALE = 2;
const LOW_ROWS = { top: ['1', '2', '3', '4', '5'], bottom: ['6', '7', '8', '9'] } as const;

/** The app's own number keys, in the theme's look: the digits, the sign or the decimal the field takes, then erasing, closing and leading on. */
export function NumberPad({ entry }: Readonly<NumberPadProps>): React.JSX.Element {
  const th = useTheme();
  const bottomInsetPt = useBottomInset();
  const window = useWindowDimensions();
  const digitPt = th.type.headline * Math.min(window.fontScale, MAX_DIGIT_SCALE);
  const { isLow, keyHeightPt, maxWidthPt } = numberPadLayoutOf(window, { touchPt: th.size.touch, digitPt });
  const Keys = isLow ? LowKeys : PhoneKeys;
  const { dismiss } = useNumberEntryControl();
  // As for the phone's keyboard, Android's back button puts the pad away before it leaves the page.
  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      dismiss('back');
      return true;
    });
    return () => subscription.remove();
  }, [dismiss]);

  return (
    <View
      style={{
        paddingTop: th.space.md,
        paddingHorizontal: isLow ? th.space.xs : th.space.md,
        paddingBottom: bottomInsetPt + th.space.sm,
        borderTopWidth: 1,
        borderTopColor: th.colors.border,
        backgroundColor: th.colors.surfaceAlt,
      }}
    >
      <View style={{ width: '100%', maxWidth: maxWidthPt, alignSelf: 'center' }}>
        <Keys entry={entry} keyHeightPt={keyHeightPt} />
      </View>
    </View>
  );
}

/** The digits as a phone lays them out, in three columns, and the other keys in a fourth of the same width. */
function PhoneKeys({ entry, keyHeightPt }: Readonly<KeysProps>): React.JSX.Element {
  const th = useTheme();
  const gap = th.space.sm;
  const { extraKey } = entry;
  const single = { ...spanStyle(1, gap), height: keyHeightPt };
  const tool = { height: keyHeightPt };
  const zeroSpan = extraKey === undefined ? 3 : 2;

  return (
    <View style={{ flexDirection: 'row', gap }}>
      <View style={{ ...spanStyle(3, gap), gap }}>
        {PHONE_ROWS.map((digits) => (
          <Row key={digits[0]} gap="sm">
            {digits.map((digit) => (
              <CharacterKey key={digit} value={digit} entry={entry} style={single} />
            ))}
          </Row>
        ))}
        <Row gap="sm">
          {extraKey === undefined ? null : <CharacterKey value={extraKey} entry={entry} style={single} />}
          <CharacterKey key={zeroSpan} value="0" entry={entry} style={{ ...spanStyle(zeroSpan, gap), height: keyHeightPt }} />
        </Row>
      </View>
      <View style={{ ...spanStyle(1, gap), gap }}>
        <CloseKey style={tool} />
        <EraseKey style={tool} />
        <SubmitKey submitKey={entry.submitKey} style={{ height: 2 * keyHeightPt + gap }} />
      </View>
    </View>
  );
}

/** Every key in two rows, for a window too low for four. */
function LowKeys({ entry, keyHeightPt }: Readonly<KeysProps>): React.JSX.Element {
  const th = useTheme();
  const { extraKey } = entry;
  const single = { ...spanStyle(1, th.space.xs), height: keyHeightPt };
  const zeroSpan = extraKey === undefined ? 2 : 1;
  const digitsOf = (digits: readonly Digit[]): React.JSX.Element[] =>
    digits.map((digit) => <CharacterKey key={digit} value={digit} entry={entry} style={single} />);

  return (
    <View style={{ gap: th.space.sm }}>
      <Row gap="xs">
        {digitsOf(LOW_ROWS.top)}
        <CloseKey style={single} />
        <EraseKey style={single} />
      </Row>
      <Row gap="xs">
        {digitsOf(LOW_ROWS.bottom)}
        <CharacterKey key={zeroSpan} value="0" entry={entry} style={{ ...spanStyle(zeroSpan, th.space.xs), height: keyHeightPt }} />
        {extraKey === undefined ? null : <CharacterKey value={extraKey} entry={entry} style={single} />}
        <SubmitKey submitKey={entry.submitKey} isNarrow style={single} />
      </Row>
    </View>
  );
}

/**
 * The width of `count` keys side by side with the gaps between them, in a row shared evenly.
 * Yoga keeps the flex basis a view was first laid out with: a key whose span changes needs its span as React key.
 */
function spanStyle(count: number, gapPt: number): ViewStyle {
  return { flexGrow: count, flexShrink: 1, flexBasis: count * KEY_BASIS_PT + (count - 1) * gapPt };
}

function CharacterKey({ value, entry, style }: Readonly<CharacterKeyProps>): React.JSX.Element {
  const tr = useT();
  const { press, takeBack } = useNumberEntryControl();
  const isSign = value === 'sign';

  return (
    <NumberKeyFace
      label={isSign ? tr.numberPad.sign : value}
      onPress={() => press(value)}
      onTakeBack={() => takeBack(value)}
      readFor={value === '1' && entry.isReaderCalled ? entry.id : undefined}
      style={style}
    >
      <Score size="headline" maxFontSizeMultiplier={MAX_DIGIT_SCALE}>
        {isSign ? '±' : value}
      </Score>
    </NumberKeyFace>
  );
}

function EraseKey({ style }: Readonly<ToolKeyProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  const { press, takeBack } = useNumberEntryControl();

  return (
    <NumberKeyFace
      kind="tool"
      label={tr.numberPad.erase}
      onPress={() => press('erase')}
      onTakeBack={() => takeBack('erase')}
      isRepeating
      style={style}
    >
      <Delete size={th.size.iconLg} color={th.colors.text} strokeWidth={th.stroke.regular} />
    </NumberKeyFace>
  );
}

function CloseKey({ style }: Readonly<ToolKeyProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  const { dismiss } = useNumberEntryControl();
  const line = { color: th.colors.text, strokeWidth: th.stroke.regular };

  return (
    <NumberKeyFace kind="tool" label={tr.numberPad.close} onPress={() => dismiss('key')} style={style}>
      <Keyboard {...line} size={th.size.iconLg} />
      <ChevronDown {...line} size={th.size.iconSm} />
    </NumberKeyFace>
  );
}
