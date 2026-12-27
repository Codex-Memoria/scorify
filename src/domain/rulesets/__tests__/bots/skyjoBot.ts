import { skyjo } from '@/catalog/games/skyjo.game';
import type { ParticipantId } from '@/domain/game/ids';
import type { GameRound } from '@/domain/game/types';
import { CARD_VALUES, finisherDoubled, GRID_CARDS, GRID_COLUMNS, gridTotal, skyjoScores } from '@/domain/rulesets/skyjo/skyjo';
import type { BotGame, BotSeat, Random } from './botKit';
import { shuffled, whole } from './botKit';

/**
 * Skyjo bots on the real 150-card deck: 12-card grids, two cards turned to start, a swap decided by
 * how much it is expected to save against a skill-dependent threshold, columns of three equal cards
 * removed, the round ending after the first fully turned grid. Totals and the finisher's doubling
 * are the app's own `gridTotal` and `skyjoScores`.
 */

type State = 'hidden' | 'open' | 'gone';

interface Cell {
  value: number;
  state: State;
}

/** The average card of the deck, what a face-down card is expected to be worth. */
const EXPECTED_HIDDEN = 5.07;
/** Cards a deck holds of each value: 5 of -2, 10 of -1, 15 of 0, 10 of each of 1 to 12. */
const COPIES: Readonly<Record<number, number>> = { [-2]: 5, 0: 15 };
/** Turns a round is played at most before it is counted as it stands. */
const MAX_TURNS_PER_ROUND = 1_000;
/** The expected saving below which even a careful bot passes on a card. */
const MIN_GAIN = 2;
/** How far a careless bot's own threshold strays from the careful one at skill 0. */
const CARELESS_SPREAD = 8;
/** What a bot staying in the round accepts to save by taking the discard: a small loss. */
const STAY_IN_GAIN = -3;

/** The 150 cards. */
export function skyjoDeck(): number[] {
  const deck = CARD_VALUES.flatMap((value) => Array.from({ length: COPIES[value] ?? 10 }, () => value));
  if (deck.length !== 150) throw new Error('A Skyjo deck holds 150 cards');
  return deck;
}

const column = (index: number): number[] => Array.from({ length: GRID_CARDS / GRID_COLUMNS }, (_, row) => index + row * GRID_COLUMNS);
const hiddenOf = (grid: readonly Cell[]): number[] => grid.flatMap((cell, i) => (cell.state === 'hidden' ? [i] : []));
const openOf = (grid: readonly Cell[]): number[] => grid.flatMap((cell, i) => (cell.state === 'open' ? [i] : []));

/** The cell that would make a column of three equal cards with `value`, if two open cells already hold it. */
function completing(grid: readonly Cell[], value: number): number | undefined {
  for (let c = 0; c < GRID_COLUMNS; c++) {
    const cells = column(c);
    const same = cells.filter((i) => grid[i]?.state === 'open' && grid[i].value === value);
    const other = cells.filter((i) => !same.includes(i) && grid[i]?.state !== 'gone');
    if (same.length === 2 && other.length === 1) return other[0];
  }
  return undefined;
}

/** Where `value` goes and what it is expected to save there: a column it completes, the worst open card, or a face-down card. */
function bestSlot(grid: readonly Cell[], value: number, keepHidden: boolean): { readonly index: number; readonly gain: number } | undefined {
  const completes = completing(grid, value);
  if (completes !== undefined) {
    // The whole column leaves: the two equal cards and the one replaced stop counting.
    const replaced = grid[completes];
    const gain = 2 * value + (replaced?.state === 'open' ? replaced.value : EXPECTED_HIDDEN);
    // A column of low cards is worth keeping.
    if (gain > 0) return { index: completes, gain };
  }
  const worst = openOf(grid).sort((a, b) => (grid[b]?.value ?? 0) - (grid[a]?.value ?? 0))[0];
  const hidden = keepHidden ? undefined : hiddenOf(grid)[0];
  const slots = [
    ...(worst === undefined ? [] : [{ index: worst, gain: (grid[worst]?.value ?? 0) - value }]),
    ...(hidden === undefined ? [] : [{ index: hidden, gain: EXPECTED_HIDDEN - value }]),
  ];
  return slots.sort((a, b) => b.gain - a.gain)[0];
}

/** One round in progress. */
class Round {
  draw: number[];
  discard: number[] = [];
  readonly grids: Cell[][];
  /** Columns removed so far. */
  cleared = 0;

  constructor(
    private readonly random: Random,
    seats: number
  ) {
    this.draw = shuffled(random, skyjoDeck());
    this.grids = Array.from({ length: seats }, () => this.draw.splice(0, GRID_CARDS).map((value): Cell => ({ value, state: 'hidden' })));
    this.discard.push(this.take());
    for (const grid of this.grids) for (const i of shuffled(random, hiddenOf(grid)).slice(0, 2)) this.reveal(grid, i);
  }

  /** One card from the pile, the discard pile shuffled back under it when it runs out. */
  take(): number {
    if (this.draw.length === 0) this.draw = shuffled(this.random, this.discard.splice(0, this.discard.length - 1));
    const card = this.draw.shift();
    if (card === undefined) throw new Error('The deck ran out');
    return card;
  }

  reveal(grid: Cell[], index: number): void {
    const cell = grid[index];
    if (cell) cell.state = 'open';
    this.clearColumns(grid);
  }

  /** Columns of three equal open cards leave the grid, their cards to the discard pile. */
  private clearColumns(grid: Cell[]): void {
    for (let c = 0; c < GRID_COLUMNS; c++) {
      const cells = column(c).map((i) => grid[i] as Cell);
      const [a, b, d] = cells;
      if (a && b && d && cells.every((cell) => cell.state === 'open') && a.value === b.value && b.value === d.value) {
        for (const cell of cells) cell.state = 'gone';
        this.cleared++;
        this.discard.push(...cells.map((cell) => cell.value));
      }
    }
  }

  /** `value` goes into the cell at `index`; the card it replaces is discarded. */
  swap(grid: Cell[], index: number, value: number): void {
    const cell = grid[index] as Cell;
    this.discard.push(cell.value);
    cell.value = value;
    this.reveal(grid, index);
  }
}

/** What a grid is expected to add up to: its turned cards, plus an average card for each face-down one. */
function estimate(grid: readonly Cell[]): number {
  return openOf(grid).reduce((sum, i) => sum + (grid[i]?.value ?? 0), 0) + hiddenOf(grid).length * EXPECTED_HIDDEN;
}

/** Whether `grid`, once its last card is turned, is expected to sit strictly below every other grid. */
function surelyLowest(round: Round, grid: Cell[]): boolean {
  const others = round.grids.filter((other) => other !== grid).map(estimate);
  return estimate(grid) < Math.min(...others);
}

/** One turn: take the discard or draw, then swap the card in or discard it and turn a card over. */
function playTurn(random: Random, skill: number, round: Round, grid: Cell[]): void {
  const careless = (random() * 2 - 1) * (1 - skill) * CARELESS_SPREAD;
  // A careful bot with one card left to turn keeps playing rather than end a round it would not win outright.
  const keepLast = hiddenOf(grid).length === 1 && !surelyLowest(round, grid) && random() < skill;
  const wanted = keepLast ? STAY_IN_GAIN : MIN_GAIN + careless;
  const top = round.discard[round.discard.length - 1] ?? 0;
  const fromDiscard = bestSlot(grid, top, keepLast);
  if (fromDiscard && fromDiscard.gain >= wanted) {
    round.discard.pop();
    round.swap(grid, fromDiscard.index, top);
    return;
  }
  const drawn = round.take();
  const slot = bestSlot(grid, drawn, keepLast);
  // A drawn card can always go onto a turned card, so a bot staying in accepts a loss under half its grid, the cost of doubling.
  const affordable = slot !== undefined && keepLast && slot.gain > -estimate(grid) / 2;
  if (slot && (slot.gain >= wanted || affordable)) {
    round.swap(grid, slot.index, drawn);
    return;
  }
  round.discard.push(drawn);
  const hidden = hiddenOf(grid);
  round.reveal(grid, hidden[whole(random, hidden.length - 1)] ?? 0);
}

/** A round's outcome: each grid's total and who turned the last card, as the Skyjo sheet records it. */
export interface SkyjoRoundResult {
  readonly scores: Record<ParticipantId, number>;
  readonly turns: number;
  /** Whether the finisher paid double. */
  readonly doubled: boolean;
  /** Columns of three equal cards removed during the round, all grids together. */
  readonly cleared: number;
  /** True when the turn limit forced the count. */
  readonly capped: boolean;
}

/** Plays one round: turns until a grid is fully turned, one more turn for each other seat, then the count. */
export function playSkyjoRound(random: Random, seats: readonly BotSeat[]): SkyjoRoundResult {
  const round = new Round(random, seats.length);
  const opened = round.grids.map((grid) => openOf(grid).reduce((sum, i) => sum + (grid[i]?.value ?? 0), 0));
  let turn = opened.indexOf(Math.max(...opened));
  let finisher = -1;
  let turns = 0;
  while (turns < MAX_TURNS_PER_ROUND) {
    if (turn === finisher) break;
    turns++;
    const grid = round.grids[turn] as Cell[];
    playTurn(random, seats[turn]?.skill ?? 0, round, grid);
    if (finisher === -1 && hiddenOf(grid).length === 0) finisher = turn;
    turn = (turn + 1) % seats.length;
  }
  const capped = finisher === -1;
  const totals: Record<ParticipantId, number> = {};
  for (const [i, seat] of seats.entries()) totals[seat.id] = gridTotal((round.grids[i] ?? []).map((cell) => cell.value));
  const finisherId = seats[capped ? 0 : finisher]?.id;
  if (finisherId === undefined) throw new Error('A round has a finisher');
  const result = { totals, finisherId };
  return { scores: skyjoScores(result), turns, doubled: finisherDoubled(result), cleared: round.cleared, capped };
}

function playRound(random: Random, seats: readonly BotSeat[], played: readonly GameRound[]): GameRound {
  return { index: played.length + 1, scores: playSkyjoRound(random, seats).scores };
}

/** The Skyjo catalogue game: rounds until someone reaches the catalogue's target, tables of 2 to 8. */
export const skyjoBot: BotGame = { id: 'skyjo', rules: skyjo.rules, sizes: [2, 8], playRound };
