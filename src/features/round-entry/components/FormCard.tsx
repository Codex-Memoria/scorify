import React from 'react';
import { useTheme } from '@/theme/ThemeProvider';
import type { SpaceToken } from '@/theme/scale';
import { Card } from '@/ui/layout/Card';

/** A form card's content and the step between its rows. */
export interface FormCardProps {
  readonly gap?: SpaceToken;
  readonly children: React.ReactNode;
}

/** A card of a deal sheet's form (the contract, the trump, the pool), padded on the theme's scale. */
export function FormCard({ gap = 'md', children }: Readonly<FormCardProps>): React.JSX.Element {
  const th = useTheme();
  return <Card style={{ gap: th.space[gap], padding: th.space.lg }}>{children}</Card>;
}
