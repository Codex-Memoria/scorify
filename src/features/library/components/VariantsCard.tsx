import React from 'react';
import { useTheme } from '@/theme/ThemeProvider';
import { Card } from '@/ui/layout/Card';
import { Column } from '@/ui/layout/Column';
import { Label } from '@/ui/typography/Label';

/** A variants card's title and its choices. */
export interface VariantsCardProps {
  readonly title: string;
  readonly children: React.ReactNode;
}

/** The titled card holding the scoring variants of a game with its own calculator. */
export function VariantsCard({ title, children }: Readonly<VariantsCardProps>): React.JSX.Element {
  const th = useTheme();
  return (
    <Column gap="sm">
      <Label>{title}</Label>
      <Card style={{ padding: th.space.lg, gap: th.space.lg }}>{children}</Card>
    </Column>
  );
}
