import { beforeEach, describe, expect, it } from '@jest/globals';
import { act, renderHook, screen, userEvent, waitFor } from '@testing-library/react-native';
import { QUICK_RULES } from '@/domain/game/scoring';
import fr from '@/i18n/fr';
import type { PlayerOrderScreenModel, PlayerOrderScreenState } from '@/features/play/hooks/usePlayerOrderScreen';
import { usePlayerOrderScreen } from '@/features/play/hooks/usePlayerOrderScreen';
import { TestProviders } from '@/test/render';
import { required } from '@/test/required';
import { resetRouter, setParams } from '@/test/router';
import { resetApp, testApp } from '@/test/testApp';

beforeEach(async () => {
  resetApp();
  resetRouter();
  const game = await testApp().services.games.start({
    templateId: null,
    name: 'Skyjo',
    rules: QUICK_RULES,
    participants: ['Ana', 'Ben', 'Cléo'].map((guestName, color) => ({ guestName, color })),
  });
  setParams({ id: game.id });
});

function ready(screen: PlayerOrderScreenState): PlayerOrderScreenModel {
  if (screen.kind === 'missing') throw new Error('The game of the route is missing');
  return screen;
}

describe('usePlayerOrderScreen', () => {
  it('moves a seat one place down', async () => {
    const { result } = await renderHook(() => usePlayerOrderScreen(), { wrapper: TestProviders });

    await act(() => ready(result.current).move(0, 1));

    await waitFor(() => expect(ready(result.current).seats.map((s) => s.guestName)).toEqual(['Ben', 'Ana', 'Cléo']));
  });

  it('seats a registered player who is not at the table, and only those', async () => {
    const zoe = await testApp().services.players.save({ name: 'Zoé', avatar: 'wizard' });
    const { result } = await renderHook(() => usePlayerOrderScreen(), { wrapper: TestProviders });
    expect(ready(result.current).join?.players.map((p) => p.name)).toEqual(['Zoé']);

    await act(() => ready(result.current).join?.addPlayer(zoe));

    await waitFor(() => expect(ready(result.current).seats.map((s) => s.playerId)).toContain(zoe.id));
    expect(ready(result.current).join?.players).toEqual([]);
  });

  it('seats the guest whose name was typed, then empties the field', async () => {
    const { result } = await renderHook(() => usePlayerOrderScreen(), { wrapper: TestProviders });
    await act(() => ready(result.current).join?.setGuestName('Dan'));

    await act(() => ready(result.current).join?.addGuest());

    await waitFor(() => expect(ready(result.current).seats.map((s) => s.guestName)).toEqual(['Ana', 'Ben', 'Cléo', 'Dan']));
    expect(ready(result.current).join?.guestName).toBe('');
  });

  it('keeps the typed name when it is refused, so it can be corrected', async () => {
    const { result } = await renderHook(() => usePlayerOrderScreen(), { wrapper: TestProviders });
    await act(() => ready(result.current).join?.setGuestName('ana'));

    await act(() => ready(result.current).join?.addGuest());

    expect(await screen.findByText(fr.errors.nameTaken)).toBeOnTheScreen();
    expect(ready(result.current).join?.guestName).toBe('ana');
    expect(ready(result.current).seats).toHaveLength(3);
  });

  it('does not seat a blank name, and says nothing about it', async () => {
    const { result } = await renderHook(() => usePlayerOrderScreen(), { wrapper: TestProviders });
    await act(() => ready(result.current).join?.setGuestName('   '));

    await act(() => ready(result.current).join?.addGuest());

    expect(ready(result.current).seats).toHaveLength(3);
    expect(screen.queryByText(fr.common.oops)).not.toBeOnTheScreen();
    expect(screen.queryByText(fr.errors.nameRequired)).not.toBeOnTheScreen();
  });

  it.each(['', '   '])('cannot add a guest while the typed name is blank (%j)', async (typed) => {
    const { result } = await renderHook(() => usePlayerOrderScreen(), { wrapper: TestProviders });

    await act(() => ready(result.current).join?.setGuestName(typed));

    expect(ready(result.current).join?.canAddGuest).toBe(false);
  });

  it('can add a guest once a name is typed', async () => {
    const { result } = await renderHook(() => usePlayerOrderScreen(), { wrapper: TestProviders });

    await act(() => ready(result.current).join?.setGuestName('Dan'));

    expect(ready(result.current).join?.canAddGuest).toBe(true);
  });

  it('keeps a seat when the user cancels its removal', async () => {
    const { result } = await renderHook(() => usePlayerOrderScreen(), { wrapper: TestProviders });
    const ana = required(ready(result.current).seats[0], 'the first seat');

    await act(() => ready(result.current).remove?.(ana));
    await userEvent.press(await screen.findByRole('button', { name: fr.confirm.cancel }));

    expect(ready(result.current).seats).toHaveLength(3);
  });

  it('takes a seat out once the user confirms', async () => {
    const { result } = await renderHook(() => usePlayerOrderScreen(), { wrapper: TestProviders });
    const ana = required(ready(result.current).seats[0], 'the first seat');

    await act(() => ready(result.current).remove?.(ana));
    await userEvent.press(await screen.findByRole('button', { name: fr.order.removeConfirm }));

    await waitFor(() => expect(ready(result.current).seats.map((s) => s.guestName)).toEqual(['Ben', 'Cléo']));
  });

  it('offers neither removing nor joining once the game is over', async () => {
    const { result } = await renderHook(() => usePlayerOrderScreen(), { wrapper: TestProviders });
    const gameId = required(testApp().store.getState().games[0], 'the game').id;

    await act(() => testApp().services.games.finish(gameId));

    await waitFor(() => expect(ready(result.current)).toMatchObject({ remove: undefined, join: undefined }));
  });
});
