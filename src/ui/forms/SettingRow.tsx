import React from 'react';
import { View } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { Body } from '@/ui/typography/Body';
import { Column } from '@/ui/layout/Column';
import { FlexBox } from '@/ui/layout/FlexBox';
import { Row } from '@/ui/layout/Row';
import { rowDivider } from '@/ui/layout/rowDivider';
import { useTextScale } from '@/ui/layout/useTextScale';

/** A setting's title and explanation, its controls, and whether it ends its card. */
export interface SettingRowProps {
  readonly title: string;
  readonly sub?: string | undefined;
  readonly last?: boolean;
  /** The controls carry the title and explanation themselves: screen readers skip the text. */
  readonly namedByControls?: boolean;
  /** A line across the row's whole width under the title and controls, for what would be cut in their narrow column. */
  readonly footer?: React.ReactNode;
  readonly children: React.ReactNode;
}

/**
 * A row of a settings card: a title and optional explanation on the left, its controls on the right; from the largest
 * text tier (decision 0014) the controls go under the title, where beside it they would leave it too narrow a column.
 */
export function SettingRow({ title, sub, last = false, namedByControls = false, footer, children }: Readonly<SettingRowProps>): React.JSX.Element {
  const th = useTheme();
  const isStacked = useTextScale() === 'largest';
  return (
    <Column gap="xs" justify="center" paddingY="md" paddingX="lg" style={{ minHeight: th.size.control, ...rowDivider(th, last) }}>
      <FlexBox
        direction={isStacked ? 'column' : 'row'}
        align={isStacked ? 'flex-start' : 'center'}
        justify={isStacked ? undefined : 'space-between'}
        gap={isStacked ? 'sm' : 'md'}
      >
        <View
          style={{ flexShrink: 1 }}
          importantForAccessibility={namedByControls ? 'no-hide-descendants' : 'auto'}
          accessibilityElementsHidden={namedByControls}
        >
          <Body size="callout" weight="medium">
            {title}
          </Body>
          {sub ? (
            <Body size="small" muted>
              {sub}
            </Body>
          ) : null}
        </View>
        <Row align="center" gap="md">
          {children}
        </Row>
      </FlexBox>
      {footer}
    </Column>
  );
}
