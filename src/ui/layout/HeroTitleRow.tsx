import React from 'react';
import { useTheme } from '@/theme/ThemeProvider';
import { Title } from '@/ui/typography/Title';
import { Column } from './Column';
import { Row } from './Row';
import { useTextScale } from './useTextScale';

/** The title of a tab and the one action that sits with it. */
export interface HeroTitleRowProps {
  readonly title: string;
  readonly action: React.ReactNode;
}

/** A Hero's title with its action on its right or, at large text sizes (decision 0014), under it, so the two never overlap. */
export function HeroTitleRow({ title, action }: Readonly<HeroTitleRowProps>): React.JSX.Element {
  const th = useTheme();
  const isStacked = useTextScale() !== 'regular';
  const heading = (
    <Title accessibilityRole="header" size="largeTitle" color={th.colors.onHero}>
      {title}
    </Title>
  );
  if (isStacked) {
    return (
      <Column gap="sm" align="flex-start">
        {heading}
        {action}
      </Column>
    );
  }
  return (
    <Row align="center" justify="space-between" gap="md">
      {heading}
      {action}
    </Row>
  );
}
