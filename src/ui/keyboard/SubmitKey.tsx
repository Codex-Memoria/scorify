import React from 'react';
import { ArrowRight } from 'lucide-react-native';
import type { ViewStyle } from 'react-native';
import { Text } from 'react-native';
import { useT } from '@/i18n';
import { BOXED_TEXT_SCALE } from '@/theme/scale';
import { useTheme } from '@/theme/ThemeProvider';
import type { NumberEntry } from './NumberEntryProvider';
import { useNumberEntryControl } from './NumberEntryProvider';
import { NumberKeyFace } from './NumberKeyFace';

/** What the key does, and the room it has. */
export interface SubmitKeyProps {
  readonly submitKey: NumberEntry['submitKey'];
  /** Draws an arrow for « Suivant », a word too long for a narrow key. */
  readonly isNarrow?: boolean;
  readonly style: ViewStyle;
}

/** « Suivant » or « OK », in the main button's own lettering, which shrinks to the key: a longer word than its width would be cut. */
export function SubmitKey({ submitKey, isNarrow = false, style }: Readonly<SubmitKeyProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  const { submit } = useNumberEntryControl();
  const { fg, font, fontSize } = th.button.primary;
  const label = submitKey === 'next' ? tr.common.next : tr.common.ok;

  return (
    <NumberKeyFace kind="main" label={label} onPress={submit} style={style}>
      {isNarrow && submitKey === 'next' ? (
        <ArrowRight size={th.size.iconLg} color={fg} strokeWidth={th.stroke.bold} />
      ) : (
        <Text
          numberOfLines={1}
          adjustsFontSizeToFit
          maxFontSizeMultiplier={BOXED_TEXT_SCALE}
          style={{ maxWidth: '100%', paddingHorizontal: th.space.xs, color: fg, fontFamily: font, fontSize: th.type[fontSize] }}
        >
          {label}
        </Text>
      )}
    </NumberKeyFace>
  );
}
