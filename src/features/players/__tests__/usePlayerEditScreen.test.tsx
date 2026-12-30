import { beforeEach, describe, expect, it } from '@jest/globals';
import { act, renderHook, waitFor } from '@testing-library/react-native';
import type { Player } from '@/domain/game/types';
import { usePlayerEditScreen } from '@/features/players/hooks/usePlayerEditScreen';
import fr from '@/i18n/fr';
import { TestProviders } from '@/test/render';
import { required } from '@/test/required';
import { resetRouter, setParams } from '@/test/router';
import { resetApp, testApp } from '@/test/testApp';

beforeEach(() => {
  resetApp();
  resetRouter();
});

const playerNamed = (name: string): Player =>
  required(
    testApp()
      .store.getState()
      .players.find((p) => p.name === name),
    name
  );

const renderSheet = async () => (await renderHook(() => usePlayerEditScreen(), { wrapper: TestProviders })).result;

describe('player sheet draft', () => {
  it('saves the avatar chosen for a player', async () => {
    const ana = await testApp().services.players.save({ name: 'Ana', avatar: 'superhero' });
    setParams({ id: ana.id });
    const result = await renderSheet();
    expect(result.current.avatar).toBe('superhero');

    await act(() => result.current.chooseAvatar('fox'));
    await act(() => result.current.save());

    await waitFor(() => expect(playerNamed('Ana')).toEqual({ ...ana, avatar: 'fox' }));
  });

  it('clears the save error once the name changes', async () => {
    const result = await renderSheet();
    await act(() => result.current.save());
    await waitFor(() => expect(result.current.error).toBe(fr.errors.nameRequired));

    await act(() => result.current.changeName('Ana'));

    expect(result.current.error).toBeNull();
  });
});
