import { useLatestState } from '@/hooks/useLatestState';
import type { ParticipantId } from '@/domain/game/ids';
import { previewEnd } from '@/domain/game/endConditions';
import type { NameOf } from '@/domain/game/participants';
import { scoresForSeat, totalOf, totals } from '@/domain/game/scoring';
import type { Game, Participant } from '@/domain/game/types';
import type { MeneGame } from '@/domain/rulesets/mene/mene';
import { MENE_MAX } from '@/domain/rulesets/mene/mene';
import { useParticipantName } from '@/hooks/useParticipantName';
import type { SheetExits } from '@/features/round-entry/hooks/useCalculatorSheet';
import type { UnavailableSheetView } from '@/features/round-entry/utils/unavailableSheet';
import { useCalculatorSheet } from '@/features/round-entry/hooks/useCalculatorSheet';
import type { Dict } from '@/i18n';
import { useT } from '@/i18n';
import { useUndoLastRound } from '@/hooks/useUndoLastRound';
import { roundUndoQuestion } from '@/utils/undoQuestion';
import { roundWordingOf } from '@/utils/roundWording';

/** What the mène sheet shows, and what its choices and buttons do. */
export interface MeneSheetView {
  /** Where the sheet's cancel and free-entry links go. */
  readonly exits: SheetExits;
  readonly title: string;
  readonly kind: MeneGame;
  readonly target: number | undefined;
  readonly saving: boolean;
  readonly teams: readonly MeneTeam[];
  readonly scorerId: ParticipantId | undefined;
  readonly pickScorer: (teamId: ParticipantId) => void;
  readonly points: number | undefined;
  readonly pickPoints: (points: number) => void;
  /** The most a team can score in one mène: six boules, eight palets. */
  readonly maxPoints: number;
  /** What validating does, or what is still to choose. */
  readonly preview: string;
  readonly canValidate: boolean;
  readonly validate: () => void;
  readonly log: readonly MeneLogItem[];
  /** Names what a press takes back from the last mène played; absent before the first one. */
  readonly undoLabel: string | undefined;
  readonly undo: () => void;
}

/** A team's total and what it still needs to reach the target. */
export interface MeneTeam {
  readonly participant: Participant;
  readonly name: string;
  readonly total: number;
  readonly left: number | undefined;
}

/** A mène already played: who scored it and how many. */
export interface MeneLogItem {
  readonly index: number;
  readonly participant: Participant;
  readonly name: string;
  readonly points: number;
}

/** The mène as picked so far: the team that scored it, and how many. */
interface MenePick {
  readonly scorerId: ParticipantId | undefined;
  readonly points: number | undefined;
}

interface PreviewInput {
  readonly scorer: MeneTeam | undefined;
  readonly other: MeneTeam | undefined;
  readonly points: number | undefined;
  /** The mène ends the game. */
  readonly isEnding: boolean;
}

/** The pétanque or palet sheet of the route's two-team game: who scored and how many in, the mène's scores out. */
export function useMeneSheetScreen(): MeneSheetView | UnavailableSheetView {
  const tr = useT();
  const { game, submit, saving, exits, unavailableView } = useCalculatorSheet('mene');
  const name = useParticipantName();
  const { drawn: pick, latest, set } = useLatestState<MenePick>(() => ({ scorerId: undefined, points: undefined }));
  const undo = useUndoLastRound(game?.id, roundUndoQuestion(roundWordingOf(tr, game?.rulesSnapshot ?? {}), game?.rounds.length ?? 0));
  if (!game) return unavailableView;

  const kind: MeneGame = game.rulesSnapshot.calculator === 'palet' ? 'palet' : 'petanque';
  const target = game.rulesSnapshot.targetScore;
  const teams = teamsOf(game, name, target);
  const { scorerId, points } = pick;
  const scorer = teams.find((t) => t.participant.id === scorerId);
  const other = scorer && teams.find((t) => t !== scorer);
  const scores = meneScores(game, pick);
  // The end is the game's own rule, as on every sheet: the target reached, or a round limit.
  const isEnding = scores !== undefined && previewEnd(game, scores).ended;
  return {
    exits,
    title: tr.mene.title(game.rounds.length + 1),
    kind,
    target,
    saving,
    teams,
    scorerId,
    pickScorer: (teamId) => set({ ...latest(), scorerId: teamId }),
    points,
    pickPoints: (scored) => set({ ...latest(), points: scored }),
    maxPoints: MENE_MAX[kind],
    preview: previewOf(tr, { scorer, other, points, isEnding }),
    canValidate: scores !== undefined,
    validate: () => {
      // The mène as it stands at the press, which can come before the last choice is drawn.
      const pressed = meneScores(game, latest());
      if (pressed) submit(pressed);
    },
    log: logOf(game, name),
    undoLabel: undoLabelOf(tr, game, name),
    undo,
  };
}

/** What the mène scores each team, once its scorer and points are picked. */
function meneScores({ participants }: Pick<Game, 'participants'>, { scorerId, points }: MenePick): Record<ParticipantId, number> | undefined {
  if (scorerId === undefined || points === undefined) return undefined;

  return scoresForSeat(
    participants.map((t) => t.id),
    scorerId,
    points
  );
}

/** Each team with its total and, under a target, the points it still needs. */
function teamsOf(game: Game, name: NameOf, target: number | undefined): MeneTeam[] {
  const score = totals(game);
  return game.participants.map((t) => {
    const total = totalOf(score, t.id);
    return { participant: t, name: name(t), total, left: target === undefined ? undefined : Math.max(0, target - total) };
  });
}

/** « Bleus +5 : 13 à 5 », with « partie gagnée » when it reaches the target, or what to choose first. */
function previewOf(tr: Dict, { scorer, other, points, isEnding }: Readonly<PreviewInput>): string {
  if (!scorer || !other || !points) return tr.mene.pick;
  const after = scorer.total + points;
  const line = isEnding ? tr.mene.previewWins : tr.mene.preview;
  return line(scorer.name, points, after, other.total);
}

/** What the undo of the last mène takes back: its points and their team, or the mène itself when no single team scored it. */
function undoLabelOf(tr: Dict, game: Game, name: NameOf): string | undefined {
  const last = game.rounds.at(-1);
  if (!last) return undefined;
  const [scorer, other] = game.participants.filter((team) => (last.scores[team.id] ?? 0) > 0);
  if (!scorer || other) return roundWordingOf(tr, game.rulesSnapshot).undoLast;

  return tr.round.undoNamed(`+${last.scores[scorer.id]}`, name(scorer));
}

/** The mènes played, each by the team that scored it; a mène nobody scored is left out. */
function logOf(game: Game, name: NameOf): MeneLogItem[] {
  return game.rounds.flatMap((r) => {
    const team = game.participants.find((t) => (r.scores[t.id] ?? 0) > 0);
    if (!team) return [];
    return [{ index: r.index, participant: team, name: name(team), points: r.scores[team.id] ?? 0 }];
  });
}
