import { scoresForSeat, totalOf, totals } from '@/domain/game/scoring';
import type { ParticipantId } from '@/domain/game/ids';
import { isTeam } from '@/domain/game/teams';
import type { Participant } from '@/domain/game/types';
import { useLatestState } from '@/hooks/useLatestState';
import { useParticipantName } from '@/hooks/useParticipantName';
import type { SheetExits } from '@/features/round-entry/hooks/useCalculatorSheet';
import type { UnavailableSheetView } from '@/features/round-entry/utils/unavailableSheet';
import { useCalculatorSheet } from '@/features/round-entry/hooks/useCalculatorSheet';
import type { Dict } from '@/i18n';
import { useT } from '@/i18n';

/** What the win counter shows and what its controls do. */
export interface WinsSheet {
  /** Where the sheet's cancel and free-entry links go. */
  readonly exits: SheetExits;
  readonly title: string;
  readonly saving: boolean;
  readonly options: readonly WinnerOption[];
  /** The round's winner once picked, or what to do before. */
  readonly verdict: string;
  readonly hasWinner: boolean;
  /** Picks a player as the round's winner, or unpicks the one already picked. */
  readonly toggleWinner: (participantId: ParticipantId) => void;
  readonly validate: () => void;
}

/** A player as a choice of winner: their wins with this round counted. */
export interface WinnerOption {
  readonly seat: Participant;
  readonly name: string;
  readonly isWinner: boolean;
  readonly winsAfter: number;
  /** The wins, with « leading » for the players ahead. */
  readonly detail: string;
  readonly a11yLabel: string;
}

interface OptionInput extends Pick<WinnerOption, 'seat' | 'name' | 'isWinner' | 'winsAfter'> {
  readonly winsBefore: number;
  /** The most wins anyone has with this round counted. */
  readonly best: number;
}

/** The win counter for games without points: the round's winner in, a win for them out. */
export function useWinsSheetScreen(): WinsSheet | UnavailableSheetView {
  const tr = useT();
  const { game, submit, saving, exits, unavailableView } = useCalculatorSheet('wins');
  const name = useParticipantName();
  const { drawn: winnerId, latest: latestWinner, set: setWinner } = useLatestState<ParticipantId | undefined>(() => undefined);
  if (!game) return unavailableView;

  const players = game.participants;
  const before = totals(game);
  const after = (participantId: ParticipantId): number => totalOf(before, participantId) + (participantId === winnerId ? 1 : 0);
  const best = Math.max(...players.map((p) => after(p.id)));
  const winner = players.find((p) => p.id === winnerId);
  return {
    exits,
    title: tr.wins.title(game.rounds.length + 1),
    saving,
    options: players.map((p) =>
      optionOf(tr, { seat: p, name: name(p), isWinner: p.id === winnerId, winsBefore: totalOf(before, p.id), winsAfter: after(p.id), best })
    ),
    verdict: winner ? (isTeam(winner) ? tr.wins.winsRoundTeam : tr.wins.winsRound)(name(winner)) : tr.wins.pickWinner,
    hasWinner: !!winner,
    toggleWinner: (participantId) => setWinner(participantId === latestWinner() ? undefined : participantId),
    validate: () => {
      // The winner as picked at the press, which can come before the last choice is drawn.
      const picked = latestWinner();
      const ids = players.map((p) => p.id);
      if (picked) submit(scoresForSeat(ids, picked, 1));
    },
  };
}

function optionOf(tr: Dict, { seat, name, isWinner, winsBefore, winsAfter, best }: Readonly<OptionInput>): WinnerOption {
  const isLeading = winsAfter === best && best > 0;
  return {
    seat,
    name,
    isWinner,
    winsAfter,
    detail: isLeading ? `${tr.wins.count(winsAfter)} · ${tr.wins.leading}` : tr.wins.count(winsAfter),
    a11yLabel: `${name}, ${tr.wins.count(winsBefore)}${isWinner ? `, ${tr.wins.winsNow}` : ''}`,
  };
}
