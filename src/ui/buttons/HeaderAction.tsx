import React from 'react';
import { Plus } from 'lucide-react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { Body } from '@/ui/typography/Body';
import { Pressable } from './Pressable';
import { pressShadow } from './pressShadow';

/** What a header action says and does. */
export interface HeaderActionProps {
  readonly label: string;
  readonly onPress: () => void;
}

/** A « + » button in the primary as drawn on the header, such as « + Nouveau », beside the title of a Hero. */
export function HeaderAction({ label, onPress }: Readonly<HeaderActionProps>): React.JSX.Element {
  const th = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => ({
        minHeight: th.size.touch,
        borderRadius: th.radius.button,
        backgroundColor: th.colors.heroPrimary.bg,
        paddingHorizontal: th.space.lg,
        flexDirection: 'row',
        alignItems: 'center',
        gap: th.space.sm,
        opacity: pressed ? th.opacity.pressedSurface : 1,
        ...pressShadow(th.colors.primaryRelief ? `0 4px 0 ${th.colors.primaryRelief}` : th.shadow.button, pressed),
      })}
    >
      <Plus size={th.size.iconMd} color={th.colors.heroPrimary.fg} strokeWidth={th.stroke.bold} />
      <Body size="body" weight="heavy" color={th.colors.heroPrimary.fg}>
        {label}
      </Body>
    </Pressable>
  );
}
