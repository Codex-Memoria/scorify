import type { TextStyle, ViewStyle } from 'react-native';
import type { TextFieldProps } from '@/ui/forms/TextField';
import type { ChainedField } from '@/ui/forms/useFieldChain';

/** What typing in a score field does. */
export interface ScoreFieldEvents {
  readonly onChangeText: (text: string) => void;
  /** Puts back the text a cancelled key changed, for a field that tells it from a text typed. */
  readonly onTakeBack?: (text: string) => void;
  readonly onFocus?: () => void;
  readonly onBlur?: () => void;
  readonly onEndEditing?: () => void;
}

/** The numbers a score field takes: whole from zero up, whole on either side of it, or in halves. */
export type ScoreKind = 'counts' | 'signed' | 'halves';

/** A score field once laid out: the box it takes in its row, and the field drawn in it. */
export interface ScoreFieldProps {
  readonly field: ScoreFieldText;
  readonly takes: ScoreKind;
  readonly box: ViewStyle;
  readonly look: TextStyle;
  readonly chained: ChainedField | undefined;
  /** Whether the app's own keys type in it, rather than the phone's keyboard. */
  readonly isOnPad: boolean;
  readonly events: ScoreFieldEvents;
}

interface ScoreFieldText extends Pick<TextFieldProps, 'label' | 'variant' | 'size' | 'bold' | 'hint' | 'placeholder'> {
  readonly value: string;
  readonly editable: boolean;
}
