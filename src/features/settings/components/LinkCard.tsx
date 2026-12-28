import React from 'react';
import { ChevronRight } from 'lucide-react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { Card } from '@/ui/layout/Card';
import { Body } from '@/ui/typography/Body';
import { settingsRowStyle } from '@/features/settings/utils/settingsRowStyle';

/** The page a card opens, its title and the current value shown before the chevron. */
export interface LinkCardProps {
  readonly title: string;
  readonly value: React.ReactNode;
  readonly onPress: () => void;
}

/** A card that opens another page, with the current value of what it sets. */
export function LinkCard({ title, value, onPress }: Readonly<LinkCardProps>): React.JSX.Element {
  const th = useTheme();
  return (
    <Card onPress={onPress} accessibilityRole="button" style={settingsRowStyle(th)}>
      <Body size="callout" weight="medium" style={{ flex: 1 }}>
        {title}
      </Body>
      {value}
      <ChevronRight size={th.size.iconMd} color={th.colors.textMuted} strokeWidth={th.stroke.regular} />
    </Card>
  );
}
