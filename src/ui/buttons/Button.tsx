import React, { useState } from 'react';
import { Check } from 'lucide-react-native';
import type { StyleProp, TextLayoutEvent, TextStyle, ViewStyle } from 'react-native';
import { Text, useWindowDimensions, View } from 'react-native';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import type { ButtonLook, ButtonVariant, Theme } from '@/theme/theme.types';
import { Body } from '@/ui/typography/Body';
import { Score } from '@/ui/typography/Score';
import type { TourTargetProps } from '@/ui/tour/TourTargetProps';
import { Pressable } from './Pressable';
import { pressShadow } from './pressShadow';

/** What a button says and does, and which of the theme's looks it takes. */
export interface ButtonProps {
  readonly label: string;
  readonly onPress: () => void;
  readonly variant?: ButtonVariant;
  readonly icon?: React.ReactNode;
  /** Whether it is the current option of a list of choices: announced selected, and ticked in place of `icon` when true. */
  readonly selected?: boolean | undefined;
  /** Secondary mono text next to the label ("5 joueurs · 3 000"). */
  readonly detail?: string;
  readonly disabled?: boolean;
  readonly style?: StyleProp<ViewStyle>;
  readonly accessibilityLabel?: string;
  /** What pressing does, when the label says too little: « Retirer » removes the last dart. */
  readonly accessibilityHint?: string;
  /**
   * What the button waits for, written under its label: it is drawn dashed and announced as unavailable
   * with this reason, but a press still reaches `onPress`, which says more about it.
   */
  readonly reason?: string | undefined;
  /** Makes the button the place the guided tour points at. */
  readonly tourTarget?: TourTargetProps;
  /** How far the label grows with the phone's text size, where it would crowd out what shares the room (a bubble's text). Unbounded by default. */
  readonly maxFontSizeMultiplier?: number;
}

interface ButtonFaceProps {
  readonly look: ButtonLook;
  readonly label: string;
  readonly icon: React.ReactNode;
  readonly selected: boolean | undefined;
  readonly detail: string | undefined;
  readonly reason: string | undefined;
  readonly maxFontSizeMultiplier: number | undefined;
}

/** The detail reads as secondary to the label, in the same colour. */
const DETAIL_OPACITY = 0.8;

/** A full-height labelled button, drawn by the theme's look for its variant (decision 0005). */
export function Button({
  label,
  onPress,
  variant = 'primary',
  icon,
  selected,
  detail,
  disabled,
  style,
  accessibilityLabel,
  accessibilityHint,
  reason,
  tourTarget,
  maxFontSizeMultiplier,
}: Readonly<ButtonProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  const waiting = reason !== undefined;
  const blocked = disabled === true;
  const look = waiting ? waitingLook(th) : th.button[variant];
  const container = containerOf(th, look, waiting);
  const face: ButtonFaceProps = { look, label, icon, selected, detail, reason, maxFontSizeMultiplier };

  return (
    <Pressable
      {...tourTarget}
      onPress={onPress}
      // A `disabled` prop, even false, overrides the accessibility state: a waiting button must still be pressed.
      disabled={blocked || undefined}
      accessibilityRole="button"
      // Always a name: Android keeps the last content description when the label goes undefined,
      // so a button done waiting would still read its reason.
      accessibilityLabel={waiting ? tr.common.labelled(label, reason) : (accessibilityLabel ?? label)}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: blocked || waiting, selected }}
      style={({ pressed }) => [
        container,
        pressShadow(look.shadow, pressed, look.pressDepth),
        pressed && { opacity: th.opacity.pressedSurface },
        disabled && { opacity: th.opacity.disabled },
        style,
      ]}
    >
      <ButtonFace {...face} />
    </Pressable>
  );
}

function ButtonFace({ look, label, icon, selected, detail, reason, maxFontSizeMultiplier }: Readonly<ButtonFaceProps>): React.JSX.Element {
  const th = useTheme();
  const { fontScale } = useWindowDimensions();
  // The tick takes the label's colour and height: the fill changes with the variant, the label with the phone's text size.
  const tickSize = th.type[look.fontSize] * Math.min(fontScale, maxFontSizeMultiplier ?? fontScale);
  const lead = selected ? <Check size={tickSize} color={look.fg} strokeWidth={th.stroke.bold} /> : icon;
  const [wraps, setWraps] = useState(false);
  // Raw Text: the theme's button look (decision 0005) fixes this label's face per variant, which Body and Title would replace with their own.
  const text: TextStyle = { fontSize: th.type[look.fontSize], fontFamily: look.font, color: look.fg, flexShrink: 1, textAlign: 'center' };
  const onTextLayout = (e: TextLayoutEvent): void => setWraps(e.nativeEvent.lines.length > 1);
  return (
    <>
      {lead}
      {/* May shrink: a label wider than the button wraps inside its padding, centred, where an unshrinking one runs out of the box. */}
      <Text style={text} onTextLayout={onTextLayout} maxFontSizeMultiplier={maxFontSizeMultiplier}>
        {label}
      </Text>
      {/* A wrapped label fills the row, so it centres beside the icon: an unseen twin of the icon on the other side centres it in the button. */}
      {wraps && lead ? (
        <View testID="button-icon-balance" aria-hidden style={{ opacity: 0 }}>
          {lead}
        </View>
      ) : null}
      {detail ? (
        <Score size="small" bold color={look.fg} style={{ opacity: DETAIL_OPACITY }}>
          {detail}
        </Score>
      ) : null}
      {reason ? (
        <Body size="small" weight="bold" color={look.fg} style={{ textAlign: 'center' }}>
          {reason}
        </Body>
      ) : null}
    </>
  );
}

/** A button waiting for something: the secondary look, muted on the alternate surface, as the field outlines are. */
function waitingLook(th: Theme): ButtonLook {
  return { ...th.button.secondary, bg: th.colors.surfaceAlt, fg: th.colors.textMuted, border: th.colors.inputBorder, shadow: undefined, relief: 0 };
}

/** The button's box in the theme's look; a least height, not a fixed one, so larger phone text grows the button. */
function containerOf(th: Theme, look: ButtonLook, waiting: boolean): ViewStyle {
  return {
    minHeight: th.button.height,
    paddingVertical: th.space.sm,
    borderRadius: th.radius.button,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: waiting ? 'column' : 'row',
    gap: waiting ? th.space.xxs : th.space.sm,
    paddingHorizontal: th.space.lg,
    backgroundColor: look.bg,
    borderWidth: look.border ? th.border.regular : 0,
    borderColor: look.border ?? undefined,
    borderStyle: waiting ? 'dashed' : 'solid',
  };
}
