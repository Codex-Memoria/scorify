import React from 'react';
import { useT } from '@/i18n';
import { BOXED_TEXT_SCALE } from '@/theme/scale';
import { useAnnounce } from '@/ui/feedback/useAnnounce';
import { Score } from '@/ui/typography/Score';

/** The score a side has in the current match or set, and the side it belongs to. */
export interface BigScoreProps {
  readonly side: string;
  readonly value: number;
  /** The digits' colour, where they sit on a coloured band. */
  readonly ink?: string;
  /** What the ink says of the score, for a screen reader: « à valider ». */
  readonly note?: string;
}

/** A side's score on its card, read from across the table: beyond the type scale on purpose. */
const SCORE_PT = 40;
/** Tighter than the face's own line, so the digits keep the card compact. */
const LINE_HEIGHT_PT = 44;

/** A side's score, big enough to read across the table, and said with the side's name as it changes. */
export function BigScore({ side, value, ink, note }: Readonly<BigScoreProps>): React.JSX.Element {
  const tr = useT();
  const said = tr.common.labelled(side, tr.format.score(value));
  const label = note === undefined ? said : `${said}, ${note}`;
  useAnnounce(label);
  return (
    <Score
      size={{ pt: SCORE_PT }}
      color={ink}
      style={{ lineHeight: LINE_HEIGHT_PT }}
      maxFontSizeMultiplier={BOXED_TEXT_SCALE}
      accessibilityLabel={label}
      accessibilityLiveRegion="polite"
    >
      {String(value)}
    </Score>
  );
}
