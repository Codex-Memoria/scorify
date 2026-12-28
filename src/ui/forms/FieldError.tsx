import React from 'react';
import { useTheme } from '@/theme/ThemeProvider';
import { useAnnounce } from '@/ui/feedback/useAnnounce';
import type { Tone } from '@/ui/layout/tone';
import { Body } from '@/ui/typography/Body';

/** What is wrong with the value of the field above. */
export interface FieldErrorProps {
  readonly message: string;
  /** The background it sits on: a card or the page, where it is written in the danger colour, or the header band, in the band's ink. */
  readonly tone?: Extract<Tone, 'surface' | 'hero'>;
}

/** The reason a form refused a value, under its field: said as it appears, and as an assertive live region. */
export function FieldError({ message, tone = 'surface' }: Readonly<FieldErrorProps>): React.JSX.Element {
  const th = useTheme();
  // Android reads the live region; iOS has none, so the message is said there.
  useAnnounce(message, { when: 'shown' });
  const onBand = tone === 'hero';
  return (
    <Body size="small" weight={onBand ? 'semi' : 'regular'} color={onBand ? th.colors.onHero : th.colors.danger} accessibilityLiveRegion="assertive">
      {message}
    </Body>
  );
}
