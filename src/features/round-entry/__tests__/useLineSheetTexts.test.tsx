import { beforeEach, describe, expect, it } from '@jest/globals';
import { act, renderHook } from '@testing-library/react-native';
import { toGameId, toParticipantId } from '@/domain/game/ids';
import { useLineSheetTexts } from '@/features/round-entry/lines/hooks/useLineSheetTexts';
import { TestProviders } from '@/test/render';
import { resetApp, testApp } from '@/test/testApp';

const ana = toParticipantId('ana');
const gameId = toGameId('g1');

beforeEach(() => {
  resetApp();
});

describe('useLineSheetTexts', () => {
  it('keeps a box filled just before the seat is finished, the sheet not drawn in between', async () => {
    const source = { gameId, participantIds: [ana], saved: undefined };
    const { result } = await renderHook(() => useLineSheetTexts(source), { wrapper: TestProviders });
    const { type, change } = result.current;

    await act(() => {
      type(ana, 'castle', '10');
      change((texts) => ({ ...texts, [ana]: { ...texts[ana], forest: '0' } }));
    });

    const filled = { [ana]: { castle: '10', forest: '0' } };
    expect(result.current.texts).toEqual(filled);
    expect(testApp().services.sheetDrafts.load(gameId, [ana], false)?.texts).toEqual(filled);
  });
});
