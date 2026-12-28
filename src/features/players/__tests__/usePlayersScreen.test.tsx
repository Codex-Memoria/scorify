import { avatarOfPlace } from '@/domain/avatars/avatars';
import { beforeEach, describe, expect, it } from '@jest/globals';
import { act, renderHook, screen, userEvent, waitFor } from '@testing-library/react-native';
import { usePlayersScreen } from '@/features/players/hooks/usePlayersScreen';
import { TestProviders } from '@/test/render';
import { firstOf } from '@/test/required';
import { resetRouter, router } from '@/test/router';
import { resetApp, testApp } from '@/test/testApp';

beforeEach(() => {
  resetApp();
  resetRouter();
});

async function savePlayers(...names: string[]): Promise<void> {
  for (const [place, name] of names.entries()) await testApp().services.players.save({ name, avatar: avatarOfPlace(place, new Set()) });
}

describe('players tab', () => {
  it('lists the players whose name contains the query, whatever the case', async () => {
    await savePlayers('Ana', 'Ben', 'Anaïs');
    const { result } = await renderHook(() => usePlayersScreen(), { wrapper: TestProviders });

    await act(() => result.current.setQuery(' ANA '));

    expect(result.current.listings.map((l) => l.player.name)).toEqual(['Ana', 'Anaïs']);
    expect(result.current.registeredCount).toBe(3);
  });

  it('deletes a player once the deletion is confirmed', async () => {
    await savePlayers('Ana');
    const { result } = await renderHook(() => usePlayersScreen(), { wrapper: TestProviders });
    const [ana] = firstOf(result.current.listings, 1, 'listed players');

    await act(() => result.current.confirmDelete(ana.player));
    await userEvent.press(await screen.findByRole('button', { name: 'Supprimer' }));

    await waitFor(() => expect(testApp().store.getState().players).toEqual([]));
  });

  it('tells the user a player could not be deleted, and keeps them listed', async () => {
    await savePlayers('Ana');
    testApp().db.deletePlayer = () => Promise.reject(new Error('disk full'));
    const { result } = await renderHook(() => usePlayersScreen(), { wrapper: TestProviders });
    const [ana] = firstOf(result.current.listings, 1, 'listed players');

    await act(() => result.current.confirmDelete(ana.player));
    await userEvent.press(await screen.findByRole('button', { name: 'Supprimer' }));

    expect(await screen.findByText('Ça n’a pas marché. Réessaie.')).toBeOnTheScreen();
    await userEvent.press(screen.getByRole('button', { name: 'OK' }));
    expect(result.current.listings.map((l) => l.player.name)).toEqual(['Ana']);
  });

  it('keeps the player when the deletion is cancelled', async () => {
    await savePlayers('Ana');
    const { result } = await renderHook(() => usePlayersScreen(), { wrapper: TestProviders });
    const [ana] = firstOf(result.current.listings, 1, 'listed players');

    await act(() => result.current.confirmDelete(ana.player));
    await userEvent.press(await screen.findByRole('button', { name: 'Annuler' }));

    expect(screen.queryByRole('button', { name: 'Supprimer' })).toBeNull();
    expect(testApp().store.getState().players).toHaveLength(1);
  });

  it('opens the profile of a listed player', async () => {
    await savePlayers('Ana');
    const { result } = await renderHook(() => usePlayersScreen(), { wrapper: TestProviders });
    const [{ player: ana }] = firstOf(result.current.listings, 1, 'listed players');

    result.current.open(ana);

    expect(router.push).toHaveBeenCalledWith({ pathname: '/players/[id]', params: { id: ana.id } });
  });
});
