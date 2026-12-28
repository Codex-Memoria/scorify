import type { ParticipantId } from '@/domain/game/ids';
import { totalOf } from '@/domain/game/scoring';
import { isTeam } from '@/domain/game/teams';
import type { ColorChoice, Participant } from '@/domain/game/types';
import type { PingPongState } from '@/domain/rulesets/match/match';
import { pairOf, setsWon } from '@/domain/rulesets/match/match';
import type { PingPongStatus } from '@/domain/rulesets/match/pingPongStatus';
import type { Dict } from '@/i18n';

/** A side of the table, its points in the set being played and its sets won. */
export interface PingPongSide {
  readonly participant: Participant;
  readonly name: string;
  readonly points: number;
  readonly setsWon: number;
  readonly isServing: boolean;
  /** The side is a team: its name takes no verb. */
  readonly isTeamSide: boolean;
}

/** A finished set of the match log, in its winner's colour. */
export interface FinishedSet {
  readonly label: string;
  readonly color: ColorChoice;
}

interface SideInput {
  readonly seat: Participant;
  readonly name: string;
  readonly state: PingPongState;
  readonly pair: readonly [ParticipantId, ParticipantId];
}

interface StatusInput {
  readonly status: PingPongStatus;
  readonly state: PingPongState;
  readonly sides: readonly [PingPongSide, PingPongSide];
}

/** A side as its counter shows it: its points in the set, its sets won, and whether it serves. */
export function sideOf({ seat, name, state, pair }: Readonly<SideInput>): PingPongSide {
  return {
    participant: seat,
    name,
    points: totalOf(state.current, seat.id),
    setsWon: setsWon(state.sets, pair, seat.id),
    isServing: !state.winnerId && state.serverId === seat.id,
    isTeamSide: isTeam(seat),
  };
}

/** The log of the sets played, each in the colour of the side that won it. */
export function finishedSets(tr: Dict, state: PingPongState, [a, b]: readonly [PingPongSide, PingPongSide]): FinishedSet[] {
  return state.sets.map((set, i) => {
    const [pointsA, pointsB] = pairOf(set, [a.participant.id, b.participant.id]);
    return { label: tr.match.setChip(i + 1, pointsA, pointsB), color: pointsA > pointsB ? a.participant.color : b.participant.color };
  });
}

/** What the sheet says of the match: who serves, a set point, a deuce, or who won. */
export function statusText(tr: Dict, { status, state, sides }: Readonly<StatusInput>): string {
  const sideById = (sideId: ParticipantId): PingPongSide => (sideId === sides[0].participant.id ? sides[0] : sides[1]);
  switch (status.kind) {
    case 'won': {
      const winner = sideById(status.winnerId);
      const loser = winner === sides[0] ? sides[1] : sides[0];
      return (winner.isTeamSide ? tr.match.matchWinsTeam : tr.match.matchWins)(winner.name, winner.setsWon, loser.setsWon);
    }
    case 'deuce':
      return tr.match.deuce(status.points, status.points);
    case 'setPoint':
      return tr.match.setPoint(sideById(status.sideId).name);
    case 'serving':
      return tr.match.setServing(state.sets.length + 1, sideById(state.serverId).name);
  }
}
