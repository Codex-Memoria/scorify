import React from 'react';
import { useTheme } from '@/theme/ThemeProvider';
import { Body } from '@/ui/typography/Body';
import { Card } from '@/ui/layout/Card';
import { useAnnounce } from '@/ui/feedback/useAnnounce';

/** The sentence to show and the colour it is written in. */
export interface VerdictProps {
  readonly text: string;
  readonly color: string;
}

/** A one-sentence statement of where things stand, centred on a card in a colour that reads in every theme; said aloud when it changes. */
export function Verdict({ text, color }: Readonly<VerdictProps>): React.JSX.Element {
  const th = useTheme();
  useAnnounce(text);
  return (
    <Card style={{ paddingVertical: th.space.md, paddingHorizontal: th.space.lg }}>
      <Body size="body" weight="bold" color={color} accessibilityLiveRegion="polite" style={{ textAlign: 'center' }}>
        {text}
      </Body>
    </Card>
  );
}
