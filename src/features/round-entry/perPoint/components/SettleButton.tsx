import React from 'react';
import { Check, X } from 'lucide-react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { Pressable } from '@/ui/buttons/Pressable';
import { pressShadow } from '@/ui/buttons/pressShadow';

/** What the button does with the points waiting on a seat, and whether any wait. */
export interface SettleButtonProps {
  readonly kind: 'check' | 'cancel';
  readonly label: string;
  readonly enabled: boolean;
  readonly onPress: () => void;
}

/** The height of the counter's row (ScoreButton's `lane`), which is the touch target. */
const MIN_HEIGHT_PT = 48;

/** Saves or drops the points waiting; at rest it fades but keeps its place, so the row never moves under the finger. */
export function SettleButton({ kind, label, enabled, onPress }: Readonly<SettleButtonProps>): React.JSX.Element {
  const th = useTheme();
  const isLitCheck = kind === 'check' && enabled;
  const ink = isLitCheck ? th.colors.onPrimary : th.colors.text;
  const Icon = kind === 'check' ? Check : X;
  return (
    <Pressable
      onPress={onPress}
      disabled={!enabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => ({
        minHeight: MIN_HEIGHT_PT,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: th.radius.card,
        borderWidth: th.border.regular,
        borderColor: isLitCheck ? th.colors.primary : ink,
        backgroundColor: isLitCheck ? th.colors.primary : th.colors.surface,
        ...(enabled ? pressShadow(th.shadow.button, pressed) : { opacity: th.opacity.disabled }),
      })}
    >
      <Icon size={th.size.iconLg} color={ink} />
    </Pressable>
  );
}
