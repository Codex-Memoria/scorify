import React from 'react';
import { Body } from '@/ui/typography/Body';

/** The dot between a value and its link, kept out of the link so screen readers do not read it. */
export function RuleSeparator(): React.JSX.Element {
  return (
    <Body size="footnote" muted aria-hidden>
      ·
    </Body>
  );
}
