import { previewEnd } from '@/domain/game/endConditions';
import type { ParticipantId } from '@/domain/game/ids';
import type { NameOf } from '@/domain/game/participants';
import { ranking, withNextRound } from '@/domain/game/scoring';
import { isTeam } from '@/domain/game/teams';
import type { Game, Participant } from '@/domain/game/types';
import { gridComplete, totalPossible } from '@/domain/rulesets/skyjo/skyjo';
import type { DealVerdictView } from '@/features/round-entry/utils/dealVerdict';
import type { Dict } from '@/i18n';
import type { SkyjoSheetState } from './skyjoSheetReducer';
import { entryTotal, gridOf, modeOf } from './skyjoSheetReducer';

interface ProblemInput {
  readonly players: readonly Participant[];
  readonly name: NameOf;
}

interface GameOverInput {
  readonly game: Game;
  readonly scores: Readonly<Record<ParticipantId, number>>;
  readonly name: NameOf;
}

/** The first grid still missing cards, or the first total no grid can make: the round waits for it. */
export function problemOf(tr: Dict, state: SkyjoSheetState, { players, name }: Readonly<ProblemInput>): string | undefined {
  const isGrid = (participantId: ParticipantId): boolean => modeOf(state, participantId) === 'grid';
  const unfinished = players.find((p) => (isGrid(p.id) ? !gridComplete(gridOf(state, p.id)) : !totalPossible(entryTotal(state, p.id))));
  if (!unfinished) return undefined;
  if (!isGrid(unfinished.id)) return tr.skyjo.totalImpossible(name(unfinished));
  return tr.skyjo.gridIncomplete(name(unfinished), gridOf(state, unfinished.id).filter((v) => v !== null).length);
}

/** Who wins the game, when the round's scores make someone reach the target. */
export function gameOverOf(tr: Dict, { game, scores, name }: Readonly<GameOverInput>): string | undefined {
  const target = game.rulesSnapshot.targetScore;
  if (target === undefined || !previewEnd(game, scores).ended) return undefined;
  const [leader] = ranking(withNextRound(game, scores));
  if (!leader) return undefined;
  const gameOver = isTeam(leader.participant) ? tr.skyjo.gameOverTeam : tr.skyjo.gameOver;
  return gameOver(target, name(leader.participant), leader.total);
}

/** The hint to pick who ended the round, then the problem that keeps it from being saved; none once both are settled. */
export function noticeOf(tr: Dict, finisherId: ParticipantId | undefined, problem: string | undefined): DealVerdictView | undefined {
  if (!finisherId) return { text: tr.skyjo.pickFinisher, tone: 'muted' };
  if (problem) return { text: problem, tone: 'danger' };
  return undefined;
}
