import type { ParticipantId } from '@/domain/game/ids';
import type { SkyjoGrid } from '@/domain/rulesets/skyjo/skyjo';
import { GRID_CARDS, gridTotal, MAX_TOTAL, MIN_TOTAL, nextEmptyCard } from '@/domain/rulesets/skyjo/skyjo';
import { parseScore } from '@/lib/parseNumber';

/** How a player's round is entered: card by card on the grid, or as a typed total. */
export type GridEntryMode = 'grid' | 'total';

/** What the Skyjo sheet holds while the round is entered, by player id. */
export interface SkyjoSheetState {
  readonly finisherId?: ParticipantId;
  readonly modes: Readonly<Record<ParticipantId, GridEntryMode>>;
  readonly grids: Readonly<Record<ParticipantId, SkyjoGrid>>;
  /** Totals as typed, read on every render so a save while typing keeps the last digit. */
  readonly texts: Readonly<Record<ParticipantId, string>>;
  /** The card the keypad enters, while it is open. */
  readonly editing?: CardPlace;
}

/** A card of a player's grid. */
export interface CardPlace {
  readonly participantId: ParticipantId;
  readonly index: number;
}

/** What the Skyjo sheet's controls do to its state. */
export type SkyjoSheetAction =
  | { readonly type: 'toggleFinisher'; readonly participantId: ParticipantId }
  | { readonly type: 'pickMode'; readonly participantId: ParticipantId; readonly mode: GridEntryMode }
  | { readonly type: 'selectCard'; readonly card: CardPlace }
  | { readonly type: 'putCard'; readonly value: number | null }
  | { readonly type: 'closeKeypad' }
  | { readonly type: 'typeTotal'; readonly participantId: ParticipantId; readonly text: string }
  | { readonly type: 'stepTotal'; readonly participantId: ParticipantId; readonly delta: number };

/** A sheet where nobody has ended the round and every player's entry is a total. */
export const INITIAL_SKYJO_SHEET: SkyjoSheetState = { modes: {}, grids: {}, texts: {} };

const EMPTY_GRID: SkyjoGrid = Array<number | null>(GRID_CARDS).fill(null);

/** The Skyjo sheet after one of its controls is used. */
export function skyjoSheetReducer(state: SkyjoSheetState, action: SkyjoSheetAction): SkyjoSheetState {
  switch (action.type) {
    case 'toggleFinisher':
      return state.finisherId === action.participantId ? withoutFinisher(state) : { ...state, finisherId: action.participantId };
    case 'pickMode':
      return { ...withoutEditing(state), modes: { ...state.modes, [action.participantId]: action.mode } };
    case 'selectCard':
      return { ...state, editing: action.card };
    case 'putCard':
      return state.editing ? putCard(state, state.editing, action.value) : state;
    case 'closeKeypad':
      return withoutEditing(state);
    case 'typeTotal':
      return { ...state, texts: { ...state.texts, [action.participantId]: action.text } };
    case 'stepTotal':
      return stepTotal(state, action.participantId, action.delta);
  }
}

/** How the player enters their round; a typed total until they pick the grid. */
export function modeOf(state: SkyjoSheetState, participantId: ParticipantId): GridEntryMode {
  return state.modes[participantId] ?? 'total';
}

/** The player's grid as entered so far. */
export function gridOf(state: SkyjoSheetState, participantId: ParticipantId): SkyjoGrid {
  return state.grids[participantId] ?? EMPTY_GRID;
}

/** The player's round total: their grid's, or the total typed, 0 while nothing is. */
export function entryTotal(state: SkyjoSheetState, participantId: ParticipantId): number {
  if (modeOf(state, participantId) === 'grid') return gridTotal(gridOf(state, participantId));
  return parseScore(state.texts[participantId] ?? '') ?? 0;
}

/** The player whose total a keypad card or a step moves; a typed total is echoed by its field. */
export function totalMovedBy(state: SkyjoSheetState, action: SkyjoSheetAction): ParticipantId | undefined {
  if (action.type === 'stepTotal') return action.participantId;
  if (action.type === 'putCard') return state.editing?.participantId;
  return undefined;
}

/** Writes the card's value, then moves the keypad on to the next empty card, or stays on a card emptied. */
function putCard(state: SkyjoSheetState, { participantId, index }: CardPlace, value: number | null): SkyjoSheetState {
  const grid = gridOf(state, participantId).map((v, i) => (i === index ? value : v));
  const next = value === null ? index : nextEmptyCard(grid, index);
  const grids = { ...state.grids, [participantId]: grid };
  return next === undefined ? { ...withoutEditing(state), grids } : { ...state, grids, editing: { participantId, index: next } };
}

function withoutFinisher({ finisherId: _finisherId, ...state }: SkyjoSheetState): SkyjoSheetState {
  return state;
}

function withoutEditing({ editing: _editing, ...state }: SkyjoSheetState): SkyjoSheetState {
  return state;
}

function stepTotal(state: SkyjoSheetState, participantId: ParticipantId, delta: number): SkyjoSheetState {
  const total = Math.min(MAX_TOTAL, Math.max(MIN_TOTAL, entryTotal(state, participantId) + delta));
  return { ...state, texts: { ...state.texts, [participantId]: String(total) } };
}
