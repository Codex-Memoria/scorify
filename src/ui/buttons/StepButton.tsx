import React from 'react';
import { useTheme } from '@/theme/ThemeProvider';
import { Body } from '@/ui/typography/Body';
import { Score } from '@/ui/typography/Score';
import { Pressable } from './Pressable';
import { pressShadow } from './pressShadow';
import { useHeldStep } from './useHeldStep';
import { BOXED_TEXT_SCALE } from '@/theme/scale';

/** A stepper button's symbol and action; `sm` draws it at the small control size, `md` at the control size. */
export interface StepButtonProps {
  readonly label: string;
  readonly symbol: '−' | '+';
  /** The step written after the symbol (« −100 »): the button then widens to its text, a square otherwise. */
  readonly amount?: string;
  readonly onPress: () => void;
  readonly size?: 'sm' | 'md';
  readonly disabled?: boolean;
}

interface StepLabelProps {
  readonly symbol: StepButtonProps['symbol'];
  readonly amount: string | undefined;
}

/** Rounded −/+ button of steppers, a bare symbol or the step it moves by; held, it keeps stepping. */
export function StepButton({ label, symbol, amount, onPress, size = 'md', disabled = false }: Readonly<StepButtonProps>): React.JSX.Element {
  const th = useTheme();
  const heldStep = useHeldStep(onPress, disabled);
  const isSmall = size === 'sm';
  // `md` is the full 48 pt target, for score steps pressed fast with the phone lying on the table; `sm` is 36 pt and borrows its slop below.
  const side = isSmall ? th.size.controlSm : th.size.control;
  return (
    <Pressable
      {...heldStep}
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      // Grows the small button's target to the touch size.
      hitSlop={isSmall ? (th.size.touch - th.size.controlSm) / 2 : 0}
      style={({ pressed }) => ({
        opacity: disabled ? th.opacity.disabled : 1,
        ...(amount === undefined ? { width: side } : { minWidth: side, paddingHorizontal: th.space.sm }),
        height: side,
        borderRadius: isSmall ? th.radius.control : th.radius.controlLarge,
        borderWidth: th.border.regular,
        borderColor: th.colors.outlineSoft,
        backgroundColor: th.colors.surface,
        alignItems: 'center',
        justifyContent: 'center',
        ...pressShadow(th.shadow.button, pressed),
      })}
    >
      <StepLabel symbol={symbol} amount={amount} />
    </Pressable>
  );
}

function StepLabel({ symbol, amount }: Readonly<StepLabelProps>): React.JSX.Element {
  if (amount === undefined) {
    return (
      <Body size="title" weight="medium" maxFontSizeMultiplier={BOXED_TEXT_SCALE}>
        {symbol}
      </Body>
    );
  }
  return (
    <Score size="body" bold numberOfLines={1} maxFontSizeMultiplier={BOXED_TEXT_SCALE}>
      {symbol}
      {amount}
    </Score>
  );
}
