import type { ParticipantId } from '@/domain/game/ids';
import { seatOf, seatPair } from '@/domain/game/seats';
import { firstServerOf, PING_PONG_LENGTHS, pingPongStateOf, setsToWin, withPoint } from '@/domain/rulesets/match/match';
import { pingPongStatus } from '@/domain/rulesets/match/pingPongStatus';
import { useParticipantName } from '@/hooks/useParticipantName';
import { useCloseMatch } from '@/features/round-entry/match/hooks/useCloseMatch';
import { useMatchDraft } from '@/features/round-entry/match/hooks/useMatchDraft';
import type { FinishedSet, PingPongSide } from '@/features/round-entry/match/utils/pingPongView';
import { finishedSets, sideOf, statusText } from '@/features/round-entry/match/utils/pingPongView';
import type { SheetExits } from '@/features/round-entry/hooks/useCalculatorSheet';
import type { UnavailableSheetView } from '@/features/round-entry/utils/unavailableSheet';
import { useCalculatorSheet } from '@/features/round-entry/hooks/useCalculatorSheet';
import { pingPongClosing } from '@/features/round-entry/match/utils/matchClosing';
import { matchControlsOf } from '@/features/round-entry/match/utils/matchControls';
import type { DealVerdictView } from '@/features/round-entry/utils/dealVerdict';
import { useT } from '@/i18n';
import { useServices } from '@/hooks/useServices';

/** What the ping-pong sheet shows and what its controls do. */
export interface PingPongSheet {
  /** Where the sheet's cancel and free-entry links go. */
  readonly exits: SheetExits;
  readonly title: string;
  readonly saving: boolean;
  /** The match lengths on offer, in sets (best of). */
  readonly lengths: readonly number[];
  readonly length: number;
  /** Whether a point is played, which locks the length and the first server. */
  readonly isStarted: boolean;
  /** The footer button: the match saved at its end, or closed ahead of it once a point is in. */
  readonly validateLabel: string;
  readonly canValidate: boolean;
  readonly firstServerId: ParticipantId;
  readonly sides: readonly [PingPongSide, PingPongSide];
  readonly setsToWin: number;
  readonly sets: readonly FinishedSet[];
  /** The service, a set point, a deuce or the match won. */
  readonly status: DealVerdictView;
  readonly isOver: boolean;
  readonly setLength: (length: number) => void;
  readonly chooseServer: (sideId: ParticipantId) => void;
  readonly scorePoint: (sideId: ParticipantId) => void;
  /** Names the side whose point a press takes back; absent before the first one. */
  readonly undoLabel: string | undefined;
  readonly undoPoint: () => void;
  readonly validate: () => void;
}

/**
 * The ping-pong match counted point by point, its service and sets followed and kept as a draft,
 * then saved as a win; the unavailable view when the game is gone, over or not seated for two sides.
 */
export function usePingPongSheetScreen(): PingPongSheet | UnavailableSheetView {
  const tr = useT();
  const { device } = useServices();
  const { id, game, submit, saving, exits, unavailableView } = useCalculatorSheet('pingPong');
  const name = useParticipantName();
  const ids = game?.participants.map((p) => p.id) ?? [];
  const { draft, latest, change, clear } = useMatchDraft(id, ids, PING_PONG_LENGTHS.preset);
  const closeMatch = useCloseMatch(submit, clear);
  const seats = game && seatPair(game);
  if (!game || !seats) return unavailableView;

  const [first, second] = seats;
  const pair = [first.id, second.id] as const;
  const state = pingPongStateOf(draft, pair);
  const sides = [sideOf({ seat: first, name: name(first), state, pair }), sideOf({ seat: second, name: name(second), state, pair })] as const;
  const isOver = !!state.winnerId;
  const lastScorer = sides.find((side) => side.participant.id === draft.points.at(-1));
  return {
    exits,
    ...matchControlsOf(tr, { played: game.rounds.length, entries: draft.points.length, isOver }),
    saving,
    lengths: PING_PONG_LENGTHS.choices,
    length: draft.length,
    firstServerId: firstServerOf(draft, pair),
    sides,
    setsToWin: setsToWin(draft.length),
    sets: finishedSets(tr, state, sides),
    status: { text: statusText(tr, { status: pingPongStatus(state, pair), state, sides }), tone: isOver ? 'success' : 'plain' },
    isOver,
    setLength: (length) => change((match) => ({ ...match, length })),
    chooseServer: (sideId) => change((match) => ({ ...match, firstServerId: sideId })),
    scorePoint: (sideId) => {
      device.haptics.selection();
      change((match) => withPoint(match, sideId, pair));
    },
    undoLabel: lastScorer && tr.round.undoNamed(tr.match.pointName, lastScorer.name),
    undoPoint: () => change((match) => ({ ...match, points: match.points.slice(0, -1) })),
    // The match as it stands at the press, which can come before the last point is drawn.
    validate: () => closeMatch(pingPongClosing(latest(), pair), (sideId) => name(seatOf(game, sideId))),
  };
}
