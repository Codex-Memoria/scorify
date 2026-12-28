import type { ParticipantId } from '@/domain/game/ids';
import type { BabyfootEvent } from '@/domain/rulesets/match/babyfoot';
import { totalOf } from '@/domain/game/scoring';
import { isTeam } from '@/domain/game/teams';
import type { ColorChoice, Participant } from '@/domain/game/types';
import type { Dict } from '@/i18n';

/** A side of the table and its goals so far. */
export interface BabyfootSide {
  readonly participant: Participant;
  readonly name: string;
  readonly goals: number;
  /** The side is a team: its name takes no verb. */
  readonly isTeamSide: boolean;
}

/** An event of the match log: the initial of its side, marked for a demi or a gamelle, in the side's colour. */
export interface MatchLogEntry {
  readonly letter: string;
  readonly color: ColorChoice;
}

interface VerdictInput {
  readonly sides: readonly BabyfootSide[];
  readonly winnerId: ParticipantId | undefined;
  readonly length: number;
}

/** The sides of the table with their goals in `score`, named by `nameOf`. */
export function sidesOf(
  participants: readonly Participant[],
  score: Readonly<Record<ParticipantId, number>>,
  nameOf: (participant: Participant) => string
): readonly BabyfootSide[] {
  return participants.map((p) => ({ participant: p, name: nameOf(p), goals: totalOf(score, p.id), isTeamSide: isTeam(p) }));
}

const EVENT_MARKS = { goal: '', demi: '½', gamelle: '−' } as const;

/** The log entry of `event`, none for a side that is not at the table. */
export function logEntryOf(sides: readonly BabyfootSide[], event: BabyfootEvent): MatchLogEntry[] {
  const side = sides.find((s) => s.participant.id === event.side);
  return side ? [{ letter: `${side.name.slice(0, 1)}${EVENT_MARKS[event.kind]}`, color: side.participant.color }] : [];
}

/** What the sheet says of the match: the length to reach, or who won and by how much. */
export function verdictOf(tr: Dict, { sides, winnerId, length }: Readonly<VerdictInput>): string {
  const winner = sides.find((s) => s.participant.id === winnerId);
  const loser = sides.find((s) => s.participant.id !== winnerId);
  if (!winner || !loser) return tr.match.firstTo(length);
  return (winner.isTeamSide ? tr.match.teamWinsTeam : tr.match.teamWins)(winner.name, winner.goals, loser.goals);
}

/** What taking back `lastEvent` says, naming it and its side; none when no event is in. */
export function undoLabelOf(tr: Dict, sides: readonly BabyfootSide[], lastEvent: BabyfootEvent | undefined): string | undefined {
  const side = sides.find((s) => s.participant.id === lastEvent?.side);
  return lastEvent && side ? tr.round.undoNamed(tr.match.eventNames[lastEvent.kind], side.name) : undefined;
}
