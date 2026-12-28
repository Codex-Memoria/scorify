import React from 'react';
import { View } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { Column } from '@/ui/layout/Column';
import { rowDivider } from '@/ui/layout/rowDivider';
import { Body } from '@/ui/typography/Body';

/** A choice's title and explanation, the control that answers it, and whether it ends its card. */
export interface ChoiceRowProps {
  readonly title: string;
  readonly sub?: string;
  readonly last?: boolean;
  /** The segmented control the title names. */
  readonly children: React.ReactNode;
}

/**
 * A row of a settings card holding a choice under its title and explanation, across the card's
 * width: its segments stretch to fill the room they get, so beside a title they would crush it to nothing.
 */
export function ChoiceRow({ title, sub, last = false, children }: Readonly<ChoiceRowProps>): React.JSX.Element {
  const th = useTheme();
  return (
    <Column gap="sm" paddingX="lg" paddingY="md" style={rowDivider(th, last)}>
      <View>
        <Body size="callout" weight="medium">
          {title}
        </Body>
        {sub ? (
          <Body size="small" muted>
            {sub}
          </Body>
        ) : null}
      </View>
      {children}
    </Column>
  );
}
