import type { Dict } from '@/i18n';

/** Where a match stands: the matches already saved, what its draft holds, and whether it is won or drawn. */
export interface MatchProgress {
  readonly played: number;
  /** The points or events the draft holds. */
  readonly entries: number;
  readonly isOver: boolean;
}

/** A match sheet's title and footer button. */
export interface MatchControls {
  readonly title: string;
  /** Whether an entry is in, which locks the match's settings. */
  readonly isStarted: boolean;
  readonly canValidate: boolean;
  /** The footer button: the match saved at its end, or closed ahead of it. */
  readonly validateLabel: string;
}

/** The title and footer button of the match sheets, ping-pong's and baby-foot's alike. */
export function matchControlsOf(tr: Dict, { played, entries, isOver }: Readonly<MatchProgress>): MatchControls {
  const isStarted = entries > 0;

  return {
    title: tr.match.title(played + 1),
    isStarted,
    canValidate: isStarted,
    validateLabel: isOver ? tr.match.validate : tr.match.finishNow,
  };
}
