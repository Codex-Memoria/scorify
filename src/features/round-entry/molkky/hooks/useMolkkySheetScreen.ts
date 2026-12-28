import { useLatestState } from '@/hooks/useLatestState';
import { totalOf } from '@/domain/game/scoring';
import { seatOf } from '@/domain/game/seats';
import type { Participant } from '@/domain/game/types';
import type { MolkkyGoal, MolkkyState } from '@/domain/rulesets/molkky/molkky';
import { molkkyGoal, molkkyStateOf, throwPoints, throwScores } from '@/domain/rulesets/molkky/molkky';
import type { MolkkyStanding } from '@/domain/rulesets/molkky/molkkyStatus';
import { molkkyStanding, molkkyThrowOutcome } from '@/domain/rulesets/molkky/molkkyStatus';
import { useParticipantName } from '@/hooks/useParticipantName';
import type { SheetExits } from '@/features/round-entry/hooks/useCalculatorSheet';
import type { UnavailableSheetView } from '@/features/round-entry/utils/unavailableSheet';
import { useCalculatorSheet } from '@/features/round-entry/hooks/useCalculatorSheet';
import type { Dict } from '@/i18n';
import { useT } from '@/i18n';

/** What the Mölkky sheet shows and what its controls do. */
export interface MolkkySheet {
  /** Where the sheet's cancel and free-entry links go. */
  readonly exits: SheetExits;
  readonly title: string;
  readonly saving: boolean;
  readonly thrower: Participant;
  readonly throwerName: string;
  /** The pins tapped as fallen, in the order they were tapped. */
  readonly fallenPins: readonly number[];
  /** « +3 » once a pin is down, a dash before. */
  readonly throwText: string;
  readonly pinsText: string;
  /** What the throw does to the thrower's score. */
  readonly note: string;
  /** Whether the game has a winner, which stops the throws. */
  readonly isOver: boolean;
  /** Whether pins are down and the game is not won. */
  readonly canValidate: boolean;
  /** Whether a miss can be recorded: no pin down, no save running, the game not won. */
  readonly canMiss: boolean;
  readonly standings: readonly MolkkyRow[];
  readonly togglePin: (pin: number) => void;
  readonly recordThrow: () => void;
  readonly recordMiss: () => void;
}

/** A player's line in the standings: score, misses in a row, and where they stand. */
export interface MolkkyRow {
  readonly seat: Participant;
  readonly name: string;
  readonly standing: MolkkyStanding;
  /** Out, won, or the points left to the target, with « throwing » for the thrower. */
  readonly detail: string;
  /** Misses in a row, out at MAX_MISSES. */
  readonly misses: number;
  readonly score: number;
}

interface NoteInput {
  readonly goal: MolkkyGoal;
  readonly before: number;
  readonly fallenPins: readonly number[];
  readonly throwerName: string;
}

interface RowInput {
  readonly goal: MolkkyGoal;
  readonly state: MolkkyState;
  readonly seat: Participant;
  readonly name: string;
}

/** The Mölkky throws one after another: the pins that fell in, the thrower's new score out. */
export function useMolkkySheetScreen(): MolkkySheet | UnavailableSheetView {
  const tr = useT();
  const { game, submit, saving, exits, unavailableView } = useCalculatorSheet('molkky', { stayOpen: true });
  const name = useParticipantName();
  const { drawn: fallenPins, latest, set } = useLatestState<readonly number[]>(() => []);
  if (!game) return unavailableView;

  const ids = game.participants.map((p) => p.id);
  const goal = molkkyGoal(game.rulesSnapshot);
  const state = molkkyStateOf(game);
  const thrower = seatOf(game, state.turnId);
  const record = (pins: readonly number[]): void => {
    const throwing = { by: thrower.id, pins };
    submit(throwScores({ ids, state, throwing, goal }), { molkky: throwing }, () => set([]));
  };
  const isOver = !!state.winnerId;
  return {
    exits,
    title: tr.molkky.title(game.rounds.length + 1),
    saving,
    thrower,
    throwerName: name(thrower),
    fallenPins,
    throwText: fallenPins.length ? `+${throwPoints(fallenPins)}` : '—',
    pinsText: pinsText(tr, fallenPins),
    note: noteOf(tr, { goal, before: totalOf(state.scores, thrower.id), fallenPins, throwerName: name(thrower) }),
    isOver,
    canValidate: !isOver && fallenPins.length > 0,
    canMiss: !isOver && !saving && fallenPins.length === 0,
    standings: game.participants.map((p) => rowOf(tr, { goal, state, seat: p, name: name(p) })),
    togglePin: (pin) => set(withPinToggled(latest(), pin)),
    // Both read the pins at the press, which can come before the last one tapped is drawn.
    recordThrow: () => {
      if (latest().length > 0) record(latest());
    },
    recordMiss: () => {
      if (latest().length === 0) record([]);
    },
  };
}

/** `pins` with `pin` stood back up if it was down, down after the others if not. */
function withPinToggled(pins: readonly number[], pin: number): readonly number[] {
  return pins.includes(pin) ? pins.filter((p) => p !== pin) : [...pins, pin];
}

function pinsText(tr: Dict, fallenPins: readonly number[]): string {
  const [pin, ...more] = fallenPins;
  if (pin === undefined) return tr.molkky.none;
  if (more.length === 0) return tr.molkky.onePin(pin);
  return tr.molkky.severalPins(fallenPins.length);
}

function noteOf(tr: Dict, { goal, before, fallenPins, throwerName }: Readonly<NoteInput>): string {
  const points = throwPoints(fallenPins);
  const raw = before + points;
  switch (molkkyThrowOutcome({ before, points, pinsDown: fallenPins.length, target: goal.target })) {
    case 'none':
      return tr.molkky.noteTap;
    case 'win':
      return tr.molkky.noteWin(before, points, throwerName);
    case 'over':
      return tr.molkky.noteOver(before, points, raw, goal.target, goal.fallback);
    case 'short':
      return tr.molkky.noteLeft(before, points, raw, goal.target - raw);
  }
}

function rowOf(tr: Dict, { goal, state, seat, name }: Readonly<RowInput>): MolkkyRow {
  const standing = molkkyStanding(state, seat.id);
  const score = totalOf(state.scores, seat.id);
  const left = tr.molkky.left(goal.target - score);
  const details: Record<MolkkyStanding, string> = {
    out: tr.molkky.out,
    won: tr.molkky.wins,
    throwing: `${tr.molkky.throwing} · ${left}`,
    waiting: left,
  };
  return { seat, name, standing, detail: details[standing], misses: state.misses[seat.id] ?? 0, score };
}
