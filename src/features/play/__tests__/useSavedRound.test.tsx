import { beforeEach, describe, expect, it } from '@jest/globals';
import { act, renderHook } from '@testing-library/react-native';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { GameId } from '@/domain/game/ids';
import { useSavedRound } from '@/features/play/hooks/useSavedRound';
import { useLiveGame } from '@/store/selectors';
import { TestProviders } from '@/test/render';
import { seatIdsOf } from '@/test/seats';
import { resetApp, testApp } from '@/test/testApp';

/** A duel of Ana and Ben with one round played, and the way to save one more of 10 each. */
async function startDuel(): Promise<{ readonly id: GameId; readonly playRound: () => Promise<unknown> }> {
  const { services } = testApp();
  const game = await services.games.start({
    templateId: null,
    name: 'Duel',
    rules: QUICK_RULES,
    participants: ['Ana', 'Ben'].map((guestName, color) => ({ guestName, color })),
  });
  const [a, b] = seatIdsOf(game, 2);
  const playRound = () => services.games.submitRound(game.id, { [a]: 10, [b]: 10 });
  await playRound();
  return { id: game.id, playRound };
}

/** The saved-round banner of the live game `id`, its screen uncovered unless `visible` says otherwise. */
function renderSaved(id: GameId, visible = true) {
  return renderHook((props: { visible: boolean }) => useSavedRound(useLiveGame(id), props.visible), {
    initialProps: { visible },
    wrapper: TestProviders,
  });
}

beforeEach(() => {
  resetApp();
});

describe('useSavedRound', () => {
  it('tells nothing of the rounds a game opens with', async () => {
    const { id } = await startDuel();

    const { result } = await renderSaved(id);

    expect(result.current.shown).toBeUndefined();
  });

  it('tells the number of the round just saved, until dismissed', async () => {
    const { id, playRound } = await startDuel();
    const { result } = await renderSaved(id);

    await act(playRound);
    expect(result.current.shown).toBe(2);

    await act(() => result.current.dismiss());
    expect(result.current.shown).toBeUndefined();
  });

  it('waits while a sheet covers the screen, and tells the round once the screen is uncovered', async () => {
    const { id, playRound } = await startDuel();
    const { result, rerender } = await renderSaved(id, false);

    await act(playRound);
    expect(result.current.shown).toBeUndefined();

    await rerender({ visible: true });
    expect(result.current.shown).toBe(2);
  });

  it('is not taken down by a sheet covering the screen again, only by the player’s action', async () => {
    const { id, playRound } = await startDuel();
    const { result, rerender } = await renderSaved(id);
    await act(playRound);

    await rerender({ visible: false });
    await rerender({ visible: true });

    expect(result.current.shown).toBe(2);
  });

  it('tells the next round after one the player dismissed', async () => {
    const { id, playRound } = await startDuel();
    const { result } = await renderSaved(id);
    await act(playRound);
    await act(() => result.current.dismiss());

    await act(playRound);

    expect(result.current.shown).toBe(3);
  });

  it('tells nothing once the game is over', async () => {
    const { id, playRound } = await startDuel();
    const { result } = await renderSaved(id);
    await act(playRound);

    await act(() => testApp().services.games.finish(id));

    expect(result.current.shown).toBeUndefined();
  });
});
