import React from 'react';
import { useTheme } from '@/theme/ThemeProvider';
import { Body } from '@/ui/typography/Body';
import { Title } from '@/ui/typography/Title';
import type { Place } from '@/features/play/utils/podiumPlaces';

/** The place of a step and the name written above it. */
export interface PodiumNameProps {
  readonly place: Place;
  readonly label: string;
}

/** The name above a step: the winner's in the display face, the others' in the bold body face, smaller. */
export function PodiumName({ place, label }: Readonly<PodiumNameProps>): React.JSX.Element {
  const th = useTheme();
  const color = th.colors.stage.text;
  if (place === 0) {
    return (
      <Title size="title" color={color} numberOfLines={1}>
        {label}
      </Title>
    );
  }
  return (
    <Body size="body" weight="bold" color={color} numberOfLines={1}>
      {label}
    </Body>
  );
}
