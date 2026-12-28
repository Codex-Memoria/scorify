import React from 'react';
import { formatList } from '@/lib/format';
import type { RankingEntry } from '@/domain/game/scoring';
import { useParticipantName } from '@/hooks/useParticipantName';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { Title } from '@/ui/typography/Title';

/** Every seat sharing the first place. */
export interface WinnerTitleProps {
  readonly winners: readonly RankingEntry[];
}

/** « Léa gagne la partie ! », or every winner of a shared first place or a winning team. */
export function WinnerTitle({ winners }: Readonly<WinnerTitleProps>): React.JSX.Element | null {
  const th = useTheme();
  const tr = useT();
  const name = useParticipantName();
  if (winners.length === 0) return null;
  // A winning team is named by its players: « Camille et Léa gagnent la partie ! ».
  const people = winners.flatMap((w) => w.participant.members ?? [w.participant]);
  return (
    // A size under the display: « Ines Capture gagne la partie ! » holds two lines on 360 dp, which leaves the ranking above the footer.
    <Title accessibilityRole="header" size="largeTitle" color={th.colors.stage.text} leading="snug" style={{ textAlign: 'center' }}>
      {tr.end.winnerTitle(formatList(people.map(name), tr.round.and), people.length)}
    </Title>
  );
}
