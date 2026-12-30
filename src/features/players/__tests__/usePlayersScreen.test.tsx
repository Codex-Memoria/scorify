import { avatarOfPlace } from '@/domain/avatars/avatars';
import { beforeEach, describe, expect, it } from '@jest/globals';
import { act, renderHook, screen, userEvent } from '@testing-library/react-native';
import { usePlayersScreen } from '@/features/players/hooks/usePlayersScreen';
import { TestProviders } from '@/test/render';
import { firstOf } from '@/test/required';
import { resetRouter } from '@/test/router';
import { resetApp, testApp } from '@/test/testApp';

beforeEach(() => {
  resetApp();
  resetRouter();
});

async function savePlayers(...names: string[]): Promise<void> {
  for (const [place, name] of names.entries()) await testApp().services.players.save({ name, avatar: avatarOfPlace(place, new Set()) });
}

describe('players tab', () => {
  it('keeps the player when the deletion is cancelled', async () => {
    await savePlayers('Ana');
    const { result } = await renderHook(() => usePlayersScreen(), { wrapper: TestProviders });
    const [ana] = firstOf(result.current.listings, 1, 'listed players');

    await act(() => result.current.confirmDelete(ana.player));
    await userEvent.press(await screen.findByRole('button', { name: 'Annuler' }));

    expect(screen.queryByRole('button', { name: 'Supprimer' })).toBeNull();
    expect(testApp().store.getState().players).toHaveLength(1);
  });
});
