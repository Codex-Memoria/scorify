import { beforeEach, describe, expect, it } from '@jest/globals';
import { act, renderHook, waitFor } from '@testing-library/react-native';
import { avatarPlace } from '@/domain/avatars/avatars';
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
  it('starts a new player on the colour the fewest players have', async () => {
    await testApp().services.players.save({ name: 'Ana', avatar: 'superhero' });

    const result = await renderSheet();

    expect(avatarPlace(result.current.avatar)).toBe(1);
  });

  it('saves the colour chosen for a player, on an avatar of that colour nobody else wears', async () => {
    await testApp().services.players.save({ name: 'Ben', avatar: 'chef' });
    const ana = await testApp().services.players.save({ name: 'Ana', avatar: 'superhero' });
    setParams({ id: ana.id });
    const result = await renderSheet();

    await act(() => result.current.chooseColor(avatarPlace('chef')));
    await act(() => result.current.save());

    await waitFor(() => expect(playerNamed('Ana')).toMatchObject({ avatar: 'key' }));
  });

  it('keeps the avatar of a player whose colour is chosen again', async () => {
    const ana = await testApp().services.players.save({ name: 'Ana', avatar: 'fox' });
    setParams({ id: ana.id });
    const result = await renderSheet();

    await act(() => result.current.chooseColor(avatarPlace('fox')));

    expect(result.current.avatar).toBe('fox');
  });

  it('saves what was typed and chosen last, even before it is drawn', async () => {
    const { current: sheet } = await renderSheet();

    await act(async () => {
      sheet.changeName('Ana');
      sheet.chooseColor(4);
      sheet.save();
    });

    await waitFor(() => expect(avatarPlace(playerNamed('Ana').avatar)).toBe(4));
  });

  it('clears the save error once the name changes', async () => {
    const result = await renderSheet();
    await act(() => result.current.save());
    await waitFor(() => expect(result.current.error).toBe(fr.errors.nameRequired));

    await act(() => result.current.changeName('Ana'));

    expect(result.current.error).toBeNull();
  });
});
