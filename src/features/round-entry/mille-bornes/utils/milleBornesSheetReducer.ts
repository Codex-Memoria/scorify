import type { ParticipantId } from '@/domain/game/ids';
import type { Distance, DistancePlays, MilleBornesResult, MilleBornesRun, Safety, SafetyHolders } from '@/domain/rulesets/mille-bornes/milleBornes';
import { canLay, finishers, milleBornesScores, runOf, tapSafety } from '@/domain/rulesets/mille-bornes/milleBornes';

/** What the 1000 Bornes sheet holds while the hand is entered. */
export interface MilleBornesSheetState {
  /** The distance cards each side laid. */
  readonly plays: Readonly<Record<ParticipantId, DistancePlays>>;
  readonly holders: SafetyHolders;
  /** Who the delayed action was ticked for: it only counts while that side is the one at 1000 km. */
  readonly delayedFor: ParticipantId | undefined;
}

/** What the 1000 Bornes sheet's controls do to its state. */
export type MilleBornesSheetAction =
  | { readonly type: 'lay'; readonly sideId: ParticipantId; readonly distance: Distance }
  | { readonly type: 'resetKm'; readonly sideId: ParticipantId }
  | { readonly type: 'tapSafety'; readonly sideId: ParticipantId; readonly card: Safety }
  | { readonly type: 'toggleDelayedAction' };

/** What a hand comes to: each side's run, who is at 1000 km, and the scores or why there are none. */
export interface MilleBornesHand {
  readonly runs: Readonly<Record<ParticipantId, MilleBornesRun>>;
  readonly finisherId: ParticipantId | undefined;
  readonly isDelayedAction: boolean;
  readonly result: MilleBornesResult;
}

/** A hand where nothing was laid. */
export const INITIAL_MILLE_BORNES_SHEET: MilleBornesSheetState = { plays: {}, holders: {}, delayedFor: undefined };

/** The distance cards the side laid. */
export function playsOf(state: MilleBornesSheetState, sideId: ParticipantId): DistancePlays {
  return state.plays[sideId] ?? {};
}

/** The hand of the sides `ids`, as entered in `state`. */
export function handOf(state: MilleBornesSheetState, ids: readonly ParticipantId[]): MilleBornesHand {
  const runs = Object.fromEntries(ids.map((id) => [id, runOf(playsOf(state, id), state.holders, id)]));
  const [finisherId] = finishers(ids, runs);
  const isDelayedAction = finisherId !== undefined && state.delayedFor === finisherId;

  return { runs, finisherId, isDelayedAction, result: milleBornesScores(ids, { runs, delayedAction: isDelayedAction }) };
}

/** The reducer of the sheet for the sides `ids`: the hand after one of its controls is used. */
export function milleBornesSheetReducer(
  ids: readonly ParticipantId[]
): (state: MilleBornesSheetState, action: MilleBornesSheetAction) => MilleBornesSheetState {
  return (state, action) => {
    switch (action.type) {
      case 'lay':
        return withCard(state, action.sideId, action.distance);
      case 'resetKm':
        return { ...state, plays: { ...state.plays, [action.sideId]: {} } };
      case 'tapSafety':
        return { ...state, holders: tapSafety(state.holders, action.card, action.sideId) };
      case 'toggleDelayedAction':
        return withDelayedActionToggled(state, ids);
    }
  };
}

/** One more `distance` card for the side, or the same state when it cannot be laid: a quick press can come before its button is drawn disabled. */
function withCard(state: MilleBornesSheetState, sideId: ParticipantId, distance: Distance): MilleBornesSheetState {
  const plays = playsOf(state, sideId);
  if (!canLay(plays, distance)) return state;

  return { ...state, plays: { ...state.plays, [sideId]: { ...plays, [distance]: (plays[distance] ?? 0) + 1 } } };
}

/** The delayed action ticked for the side at 1000 km, or taken back; ticked for nobody while no side is there. */
function withDelayedActionToggled(state: MilleBornesSheetState, ids: readonly ParticipantId[]): MilleBornesSheetState {
  const { finisherId, isDelayedAction } = handOf(state, ids);

  return { ...state, delayedFor: isDelayedAction ? undefined : finisherId };
}
