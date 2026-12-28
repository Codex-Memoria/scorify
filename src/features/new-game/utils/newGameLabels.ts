import type { LineUpIssue } from '@/domain/game/newGame';
import { hasGuest } from '@/domain/game/teams';
import { isFinishOrder } from '@/domain/game/counting';
import type { Rules } from '@/domain/game/types';
import type { Dict } from '@/i18n';
import { formatList } from '@/lib/format';
import type { Seat } from '@/features/new-game/utils/lineUp';
import type { NewGameStep } from '@/features/new-game/utils/newGameReducer';
import { inlineList } from '@/utils/inlineList';
import { lineUpIssueText } from '@/utils/lineUpIssueText';
import { gameEnds } from '@/utils/ruleLabels';

/** What the hint under the seats is about: the line-up, what keeps it from the rules, and the rules. */
export interface LineUpHintInput {
  readonly issue: LineUpIssue | undefined;
  readonly rules: Readonly<Rules>;
  readonly seats: readonly Seat[];
}

/**
 * What the hint under the seats says: what keeps the game from starting, or how to seat players, and what a dashed
 * guest avatar means once a guest sits.
 */
export function lineUpHint(tr: Dict, { issue, rules, seats }: Readonly<LineUpHintInput>): string {
  const rulesIssue = lineUpIssueText(tr, issue, rules);
  if (rulesIssue) return rulesIssue;
  return seats.some(hasGuest) ? `${tr.newGame.hint} ${tr.newGame.guestLegend}` : tr.newGame.hint;
}

/** What the start button waits for: the line-up's issue in words, or nothing once the table suits the rules. */
export function launchReason(tr: Dict, issue: LineUpIssue | undefined, rules: Readonly<Rules>): string | undefined {
  return issue === 'empty' ? tr.newGame.noPlayers : lineUpIssueText(tr, issue, rules);
}

/** The header's strong chip: who wins, a darts game being won by the first player down to 0; a finish order and a point race name their counting. */
export function winChip(tr: Dict, rules: Readonly<Pick<Rules, 'winCondition' | 'calculator'>>): string {
  if (rules.calculator === 'darts') return tr.darts.firstToZero;
  if (isFinishOrder(rules)) return tr.rules.countingFinishOrder;
  if (rules.calculator === 'perPoint') return tr.rules.countingPerPoint;
  return rules.winCondition === 'highest' ? tr.rules.highestWins : tr.rules.lowestWins;
}

/** The header's second chip: the players the game takes, or for a quick game that it ends by hand, which a finish order and a point race do not. */
export function detailChip(tr: Dict, rules: Readonly<Pick<Rules, 'minPlayers' | 'maxPlayers' | 'calculator'>>, isFromTemplate: boolean): string {
  if (isFromTemplate || isFinishOrder(rules) || rules.calculator === 'perPoint') return tr.rules.playersRange(rules.minPlayers, rules.maxPlayers);
  return tr.newGame.manualEndChip;
}

/** What a step's button says: the step it opens, or that it starts the game, then that the game is starting. */
export function stepAction(tr: Dict, next: NewGameStep | undefined, isStarting: boolean): string {
  if (isStarting) return tr.newGame.launching;
  if (next === 'teams') return tr.teams.next;

  return next === 'rules' ? tr.newGame.toRules : tr.newGame.launch;
}

/** The rules a game is about to start with, and the expansions it is played with: « Règles pour cette partie : fin à 100 · 10 tours ». */
export function rulesRecap(tr: Dict, rules: Readonly<Rules>, expansions: readonly string[]): string {
  return tr.common.labelled(tr.newGame.rulesTitle, recapOf(tr, rules, expansions));
}

/** What the rules card sets of a game: the names of its expansions when it is scored at its end, else when it ends; a finish order has only its counting. */
function recapOf(tr: Dict, rules: Readonly<Rules>, expansions: readonly string[]): string {
  if (isFinishOrder(rules)) return tr.rules.countingFinishOrder;
  if (!rules.finalScoring) return inlineList(gameEnds(tr, rules));

  return expansions.length === 0 ? tr.newGame.noExpansion : formatList(expansions, tr.round.and);
}
