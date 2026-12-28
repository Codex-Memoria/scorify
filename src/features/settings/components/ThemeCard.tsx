import React from 'react';
import { View } from 'react-native';
import { Check } from 'lucide-react-native';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import type { Theme } from '@/theme/theme.types';
import { Pressable } from '@/ui/buttons/Pressable';
import { Column } from '@/ui/layout/Column';
import { Row } from '@/ui/layout/Row';
import { Body } from '@/ui/typography/Body';
import { Title } from '@/ui/typography/Title';
import { useTextScale } from '@/ui/layout/useTextScale';
import { ThemePreview } from './ThemePreview';
import { themeCardLayout } from '@/features/settings/utils/themeCardLayout';

/** A theme on offer, whether it is the current one, and what picking it does. */
export interface ThemeCardProps {
  readonly theme: Theme;
  readonly on: boolean;
  readonly onPress: () => void;
}

interface SwatchesProps {
  readonly theme: Theme;
}

interface CheckBadgeProps {
  readonly stacked: boolean;
}

/** A theme as a radio option: its miniature, name, tagline and colours. */
export function ThemeCard({ theme, on, onPress }: Readonly<ThemeCardProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  const name = tr.themes.names[theme.id];
  const tagline = tr.themes.taglines[theme.id];
  const layout = themeCardLayout(th, useTextScale());
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ checked: on }}
      accessibilityLabel={`${name}, ${tagline}`}
      style={({ pressed }) => ({
        ...layout.frame,
        backgroundColor: th.colors.surface,
        borderColor: on ? th.colors.text : (th.colors.cardBorder ?? 'transparent'),
        boxShadow: th.shadow.card,
        opacity: pressed ? th.opacity.pressedSurface : 1,
      })}
    >
      <ThemePreview theme={theme} />
      <Column style={layout.text}>
        <Title size="title" fonts={theme.fonts}>
          {name}
        </Title>
        <Body size="small" muted>
          {tagline}
        </Body>
        <Swatches theme={theme} />
      </Column>
      {on ? <CheckBadge stacked={layout.stacked} /> : null}
    </Pressable>
  );
}

function Swatches({ theme }: Readonly<SwatchesProps>): React.JSX.Element {
  const th = useTheme();
  const size = th.size.iconMd;
  return (
    <Row gap="xs" marginTop="sm">
      {theme.preview.swatches.map((color, i) => (
        <View
          key={i}
          style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: color, borderWidth: 1, borderColor: th.colors.inputBorder }}
        />
      ))}
    </Row>
  );
}

/** The mark of the chosen theme: at the card's end, or over the miniature's row when the card is stacked. */
function CheckBadge({ stacked }: Readonly<CheckBadgeProps>): React.JSX.Element {
  const th = useTheme();
  const size = th.size.iconLg;
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: th.colors.text,
        alignItems: 'center',
        justifyContent: 'center',
        ...(stacked ? { position: 'absolute', top: th.space.md, end: th.space.md } : {}),
      }}
    >
      <Check size={th.size.iconSm} color={th.colors.surface} strokeWidth={th.stroke.heavy} />
    </View>
  );
}
