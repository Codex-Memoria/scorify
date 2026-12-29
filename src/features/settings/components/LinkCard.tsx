import React from 'react';
import { ChevronRight } from 'lucide-react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { Card } from '@/ui/layout/Card';
import { Body } from '@/ui/typography/Body';
import { settingsRowStyle } from '@/features/settings/utils/settingsRowStyle';

/** The page a card opens: its title, and the current value shown before the chevron unless the title is that value. */
export interface LinkCardProps {
  readonly title: string;
  readonly value?: React.ReactNode;
  /** What screen readers say of the card, for a title that names only the value; its texts by default. */
  readonly accessibilityLabel?: string;
  readonly onPress: () => void;
}

/** A card that opens another page, with the current value of what it sets. */
export function LinkCard({ title, value, accessibilityLabel, onPress }: Readonly<LinkCardProps>): React.JSX.Element {
  const th = useTheme();
  return (
    <Card onPress={onPress} accessibilityRole="button" accessibilityLabel={accessibilityLabel} style={settingsRowStyle(th)}>
      <Body size="callout" weight="medium" style={{ flex: 1 }}>
        {title}
      </Body>
      {value}
      <ChevronRight size={th.size.iconMd} color={th.colors.textMuted} strokeWidth={th.stroke.regular} />
    </Card>
  );
}
