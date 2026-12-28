import React from 'react';
import { Column } from '@/ui/layout/Column';
import { Body } from '@/ui/typography/Body';

/** The sentence that explains how a way of counting goes. */
export interface CountingNoteProps {
  readonly text: string;
}

/** The line under a card's rules that says how a way of counting goes: wins, the finish order, or one count at the end. */
export function CountingNote({ text }: Readonly<CountingNoteProps>): React.JSX.Element {
  return (
    <Column padding="lg">
      <Body size="footnote" muted>
        {text}
      </Body>
    </Column>
  );
}
