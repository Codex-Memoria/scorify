import React from 'react';
import { useTheme } from '@/theme/ThemeProvider';
import { Column } from '@/ui/layout/Column';
import { rowDivider } from '@/ui/layout/rowDivider';
import { useTextScale } from '@/ui/layout/useTextScale';
import { Body } from '@/ui/typography/Body';

interface ChoiceProps {
  readonly title: string;
  /** Under the control: what the choice means, or what stays possible. */
  readonly hint?: string;
  readonly last?: boolean;
  readonly children: React.ReactNode;
}

/**
 * Whether the choices stack, from the large text step (1.3). A 330 pt screen leaves a row 249 pt in the
 * bordered-card themes, at 13 pt: a third holds « Podwójne » (62.8 pt in DM Sans 800) up to 1.32, a
 * quarter the game's fourth start, « 1001 » (28.6 pt in Atkinson, the widest face), up to 2.18.
 */
export function useStackedChoices(): boolean {
  return useTextScale() !== 'regular';
}

/** A question over its choices, as the quick game's counting is asked. */
export function Choice({ title, hint, last = false, children }: Readonly<ChoiceProps>): React.JSX.Element {
  const th = useTheme();
  return (
    <Column gap="sm" paddingX="lg" paddingY="md" style={rowDivider(th, last)}>
      <Body size="callout" weight="medium">
        {title}
      </Body>
      {children}
      {hint ? (
        <Body size="footnote" muted>
          {hint}
        </Body>
      ) : null}
    </Column>
  );
}
