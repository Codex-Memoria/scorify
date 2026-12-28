import { describe, expect, it } from '@jest/globals';
import { toParticipantId } from '@/domain/game/ids';
import type { MilleBornesSheetAction, MilleBornesSheetState } from '@/features/round-entry/mille-bornes/utils/milleBornesSheetReducer';
import {
  handOf,
  INITIAL_MILLE_BORNES_SHEET,
  milleBornesSheetReducer,
  playsOf,
} from '@/features/round-entry/mille-bornes/utils/milleBornesSheetReducer';

const ANA = toParticipantId('ana');
const BEN = toParticipantId('ben');
const SIDES = [ANA, BEN];

const after = (...actions: readonly MilleBornesSheetAction[]): MilleBornesSheetState =>
  actions.reduce(milleBornesSheetReducer(SIDES), INITIAL_MILLE_BORNES_SHEET);

const trip = (sideId: typeof ANA): MilleBornesSheetAction[] => Array.from({ length: 10 }, () => ({ type: 'lay', sideId, distance: 100 }));

describe('milleBornesSheetReducer', () => {
  it('lays a card only while the rules allow it', () => {
    const state = after(...trip(ANA), { type: 'lay', sideId: ANA, distance: 25 });

    expect(playsOf(state, ANA)).toEqual({ 100: 10 });
  });

  it('ticks the delayed action for the side at 1000 km, and takes it back', () => {
    const ticked = after(...trip(ANA), { type: 'toggleDelayedAction' });

    expect(handOf(ticked, SIDES)).toMatchObject({ finisherId: ANA, isDelayedAction: true });
    expect(handOf(milleBornesSheetReducer(SIDES)(ticked, { type: 'toggleDelayedAction' }), SIDES).isDelayedAction).toBe(false);
  });

  it('ticks the delayed action for nobody while no side is at 1000 km', () => {
    const state = after({ type: 'toggleDelayedAction' }, ...trip(BEN));

    expect(handOf(state, SIDES)).toMatchObject({ finisherId: BEN, isDelayedAction: false });
  });
});
