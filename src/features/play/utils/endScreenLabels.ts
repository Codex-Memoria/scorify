import { traitsOf } from '@/domain/game/calculators';
import { isFinishOrder } from '@/domain/game/counting';
import { minutesBetween } from '@/lib/duration';
import type { FinishedGame, Rules } from '@/domain/game/types';
import type { SpokenLine } from '@/features/play/utils/spokenLine';
import type { Dict } from '@/i18n';
import { roundWordingOf } from '@/utils/roundWording';
import { seatWordingOf } from '@/utils/seatWording';

/** Why the game ended: its target, the last player still in, its round limit, its final round, its finish order, or « Terminer ». */
export function endReasonLabel(tr: Dict, game: Readonly<FinishedGame>): string {
  switch (game.endReason) {
    case 'target':
      return tr.end.reasonTarget(game.rulesSnapshot.targetScore ?? 0);
    case 'maxRounds':
      return roundLimitLabel(tr, game);
    case 'lastStanding':
      return tr.end.reasonLastStanding;
    case 'final':
      return tr.end.reasonFinal;
    case 'finishOrder':
      return tr.end.reasonFinishOrder;
    case 'manual':
      return tr.end.reasonManual;
  }
}

/** The rounds played to the limit, or for a darts game limited in visits, the visits each player threw. */
function roundLimitLabel(tr: Dict, game: Readonly<FinishedGame>): string {
  const visits = game.rulesSnapshot.darts?.visits;
  return visits === undefined ? roundWordingOf(tr, game.rulesSnapshot).reason(game.rounds.length) : tr.darts.reasonVisits(visits);
}

/** The line under the game's name on the shared picture: the rounds and the players or teams, or these alone for a finish order's one round. */
export function shareSubtitle(tr: Dict, game: Readonly<FinishedGame>): string {
  const seats = seatWordingOf(tr, game)(game.participants.length);
  if (isFinishOrder(game.rulesSnapshot)) return seats;

  return `${roundWordingOf(tr, game.rulesSnapshot).count(game.rounds.length)} · ${seats}`;
}

/**
 * Whether the shared picture writes the totals with their unit, « 3 pts ». A finish order's picture does:
 * its steps say the place as an ordinal (« 1er »), so a figure with its unit cannot be read as a place,
 * and the picture has no list of the top three to carry the points. Other games keep the bare total.
 */
export function shareWritesPointsUnit(rules: Readonly<Pick<Rules, 'calculator'>>): boolean {
  return isFinishOrder(rules);
}

/**
 * The header's line under the end reason: the game, the rounds played, or a
 * darts game's visits, and the time taken. The rounds are left out when the end reason counts them.
 */
export function endSummary(tr: Dict, game: Readonly<FinishedGame>): SpokenLine {
  // A finish order is one round placing every seat: « 1 tour » would tell nothing.
  if (game.endReason === 'maxRounds' || isFinishOrder(game.rulesSnapshot)) return endShortSummary(tr, game);
  return summaryLine(tr, game, [roundsPlayed(tr, game)]);
}

/** The header's one line at the largest text tier: the game and its time, the rest left to the rounds tab. */
export function endShortSummary(tr: Dict, game: Readonly<FinishedGame>): SpokenLine {
  return summaryLine(tr, game, []);
}

/** The rounds played, or a darts game's visits: a darts round is one visit, and counts as such; a finish order names its counting. */
export function roundsPlayed(tr: Dict, game: Readonly<FinishedGame>): string {
  if (isFinishOrder(game.rulesSnapshot)) return tr.rules.countingFinishOrder;
  if (traitsOf(game.rulesSnapshot).roundNoun === 'visit') return tr.darts.visits(game.rounds.length);
  return roundWordingOf(tr, game.rulesSnapshot).count(game.rounds.length);
}

function summaryLine(tr: Dict, game: Readonly<FinishedGame>, between: readonly string[]): SpokenLine {
  const minutes = minutesBetween(game.startedAt, game.endedAt);
  const line = (duration: string): string => [game.name, ...between, duration].join(' · ');
  return { text: line(tr.common.duration(minutes)), a11y: line(tr.common.durationA11y(minutes)) };
}
