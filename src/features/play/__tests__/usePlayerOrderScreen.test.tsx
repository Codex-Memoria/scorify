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
  it('seats the guest whose name was typed, then empties the field', async () => {
    const { result } = await renderHook(() => usePlayerOrderScreen(), { wrapper: TestProviders });
    await act(() => ready(result.current).join?.setGuestName('Dan'));

    await act(() => ready(result.current).join?.addGuest());

    await waitFor(() => expect(ready(result.current).seats.map((s) => s.guestName)).toEqual(['Ana', 'Ben', 'Cléo', 'Dan']));
    expect(ready(result.current).join?.guestName).toBe('');
  });

  it('does not seat a blank name, and says nothing about it', async () => {
    const { result } = await renderHook(() => usePlayerOrderScreen(), { wrapper: TestProviders });
    await act(() => ready(result.current).join?.setGuestName('   '));

    await act(() => ready(result.current).join?.addGuest());

    expect(ready(result.current).seats).toHaveLength(3);
    expect(screen.queryByText(fr.common.oops)).not.toBeOnTheScreen();
    expect(screen.queryByText(fr.errors.nameRequired)).not.toBeOnTheScreen();
  });

  it('keeps a seat when the user cancels its removal', async () => {
    const { result } = await renderHook(() => usePlayerOrderScreen(), { wrapper: TestProviders });
    const ana = required(ready(result.current).seats[0], 'the first seat');

    await act(() => ready(result.current).remove?.(ana));
    await userEvent.press(await screen.findByRole('button', { name: fr.confirm.cancel }));

    expect(ready(result.current).seats).toHaveLength(3);
  });
});
