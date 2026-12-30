import { describe, expect, it } from '@jest/globals';
import { toParticipantId } from '@/domain/game/ids';
import type { SkyjoSheetAction, SkyjoSheetState } from '@/features/round-entry/skyjo/utils/skyjoSheetReducer';
import { INITIAL_SKYJO_SHEET, skyjoSheetReducer } from '@/features/round-entry/skyjo/utils/skyjoSheetReducer';

const after = (...actions: SkyjoSheetAction[]): SkyjoSheetState => actions.reduce(skyjoSheetReducer, INITIAL_SKYJO_SHEET);

describe('skyjoSheetReducer', () => {
  const ana = toParticipantId('ana');

  it('unpicks the finisher tapped again', () => {
    const state = after({ type: 'toggleFinisher', participantId: ana }, { type: 'toggleFinisher', participantId: ana });

    expect(state.finisherId).toBeUndefined();
  });

  it('ignores a value while no card is picked', () => {
    const state = after({ type: 'putCard', value: 3 });

    expect(state).toEqual(INITIAL_SKYJO_SHEET);
  });
});
