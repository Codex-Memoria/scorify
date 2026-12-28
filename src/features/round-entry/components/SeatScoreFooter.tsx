import React from 'react';
import { Body } from '@/ui/typography/Body';
import { Score } from '@/ui/typography/Score';

/** The note on the footer's left and the seat's score for the round, which is undefined while the round cannot be scored. */
export interface SeatScoreFooterProps {
  readonly text: string;
  readonly score: number | undefined;
}

/** The footer of a seat card that scores a round: a note and the round's score, « — » without one. */
export function SeatScoreFooter({ text, score }: Readonly<SeatScoreFooterProps>): React.JSX.Element {
  return (
    <>
      <Body size="footnote" muted style={{ flex: 1 }}>
        {text}
      </Body>
      <Score size="titleLarge">{score === undefined ? '—' : String(score)}</Score>
    </>
  );
}
