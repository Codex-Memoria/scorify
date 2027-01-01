import React from 'react';
import type { StyleProp, TextInputInstance, TextInputProps, TextStyle } from 'react-native';
import { TextInput } from 'react-native';
import type { FontName } from '@/theme/fonts';
import { useTheme } from '@/theme/ThemeProvider';
import type { Theme } from '@/theme/theme.types';
import type { TextSize } from '@/theme/scale';
import { withAlpha } from '@/theme/color';
import { pointsOf } from '@/ui/typography/textSize';

/** A text field's value, events and keyboard, its look and what a screen reader calls it. */
export interface TextFieldProps extends Pick<
  TextInputProps,
  | 'value'
  | 'onChangeText'
  | 'onSubmitEditing'
  | 'onFocus'
  | 'onBlur'
  | 'onEndEditing'
  | 'placeholder'
  | 'autoFocus'
  | 'returnKeyType'
  | 'submitBehavior'
  | 'keyboardType'
  | 'showSoftInputOnFocus'
  | 'caretHidden'
  | 'onPressIn'
  | 'selectTextOnFocus'
  | 'selection'
  | 'editable'
  | 'maxLength'
  | 'maxFontSizeMultiplier'
> {
  /** The input, for a screen that moves the focus between its fields. */
  readonly ref?: React.Ref<TextInputInstance>;
  readonly label: string;
  /** What a screen reader says after the label: what is wrong with the value, for one. */
  readonly hint?: string | undefined;
  readonly variant?: TextFieldVariant;
  /** A text size over the variant's own. */
  readonly size?: TextSize | undefined;
  /** Sets the text in the heavier cut of the variant's face, as Score and Title do. */
  readonly bold?: boolean;
  /** Outlined in the danger colour, as after a failed save. */
  readonly invalid?: boolean;
  /** Computed values only (decision 0007): a measured width, the colours of a state. */
  readonly style?: StyleProp<TextStyle>;
}

/**
 * How a field is drawn:
 * - `form`: a bordered box on a card or the page, one touch target high;
 * - `formLarge`: the same box one control high, in a larger semibold cut, for the field a screen is about;
 * - `heading`: no frame, in the display face, as a name heading a card;
 * - `heroTitle`: underlined, in the display face, on the dark header band;
 * - `message`: the bordered box several lines high, for a text of a few sentences;
 * - `bare`: no frame, inside a box its parent draws, as a search box;
 * - `score`: centred digits in the mono face, in a box one control high.
 */
export type TextFieldVariant = 'form' | 'formLarge' | 'heading' | 'heroTitle' | 'message' | 'bare' | 'score';

interface FieldLook {
  readonly font: FontName;
  readonly boldFont: FontName;
  readonly placeholder: string;
  readonly style: TextStyle;
}

/** The underline of a title typed on the header: the winner's colour, half seen. */
const HERO_UNDERLINE_ALPHA = 0.5;

/** The height of a message's box, in controls: room for four or five lines before it grows. */
const MESSAGE_CONTROLS = 3;

/** Each variant's faces, placeholder colour and frame, worked out from the theme. */
const LOOKS: Readonly<Record<TextFieldVariant, (th: Theme) => FieldLook>> = {
  form: (th) => ({
    ...bodyFaces(th, th.fonts.body),
    style: { ...boxOf(th), minHeight: th.size.touch, paddingHorizontal: th.space.md, fontSize: th.type.callout },
  }),
  formLarge: (th) => ({
    ...bodyFaces(th, th.fonts.bodySemi),
    style: { ...boxOf(th), minHeight: th.size.control, paddingHorizontal: th.space.md, fontSize: th.type.lead },
  }),
  heading: (th) => ({
    font: th.fonts.display,
    boldFont: th.fonts.displayBold,
    placeholder: th.colors.placeholder,
    style: { fontSize: th.type.title, color: th.colors.text, paddingVertical: th.space.xs },
  }),
  heroTitle: (th) => ({
    font: th.fonts.display,
    boldFont: th.fonts.displayBold,
    placeholder: th.colors.heroMuted,
    style: {
      borderBottomWidth: th.border.thick,
      borderBottomColor: withAlpha(th.colors.stage.highlight, HERO_UNDERLINE_ALPHA),
      color: th.colors.onHero,
      fontSize: th.type.largeTitle,
      paddingVertical: th.space.xs,
    },
  }),
  message: (th) => ({
    ...bodyFaces(th, th.fonts.body),
    // Android centres the text of a tall field.
    style: { ...boxOf(th), minHeight: th.size.control * MESSAGE_CONTROLS, padding: th.space.md, fontSize: th.type.callout, textAlignVertical: 'top' },
  }),
  bare: (th) => ({
    ...bodyFaces(th, th.fonts.body),
    placeholder: th.colors.textMuted,
    style: { flex: 1, minHeight: th.size.touch, fontSize: th.type.callout, color: th.colors.text },
  }),
  score: (th) => ({
    font: th.fonts.mono,
    boldFont: th.fonts.monoBold,
    placeholder: th.colors.placeholder,
    style: { ...boxOf(th), minHeight: th.size.control, padding: 0, textAlign: 'center', fontSize: th.type.titleLarge },
  }),
};

/** Text typed by the user, in one of the theme's faces: the only text input of the screens (decision 0007). */
export function TextField({
  label,
  hint,
  variant = 'form',
  size,
  bold = false,
  invalid = false,
  style,
  ...input
}: Readonly<TextFieldProps>): React.JSX.Element {
  const th = useTheme();
  const look = LOOKS[variant](th);
  return (
    <TextInput
      {...input}
      multiline={variant === 'message'}
      accessibilityLabel={label}
      accessibilityHint={hint}
      placeholderTextColor={look.placeholder}
      style={[
        look.style,
        { fontFamily: bold ? look.boldFont : look.font },
        size !== undefined && { fontSize: pointsOf(th, size) },
        invalid && { borderColor: th.colors.danger },
        style,
      ]}
    />
  );
}

/** The body face from `font` up to its bold cut, with the placeholder colour of cards and pages. */
function bodyFaces(th: Theme, font: FontName): Omit<FieldLook, 'style'> {
  return { font, boldFont: th.fonts.bodyBold, placeholder: th.colors.placeholder };
}

/** The outlined box of form and score fields, on the surface colour. */
function boxOf(th: Theme): TextStyle {
  return {
    borderWidth: 1,
    borderColor: th.colors.inputBorder,
    borderRadius: th.radius.control,
    backgroundColor: th.colors.surface,
    color: th.colors.text,
  };
}
