import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { AccessibilityInfo } from 'react-native';
import { fireEvent, screen, userEvent, waitFor } from '@testing-library/react-native';
import EditPlayerSheet from '@/features/players/screens/PlayerEditScreen';
import { AVATARS } from '@/domain/avatars/avatars';
import { SEAT_NAME_MAX_LENGTH } from '@/domain/game/playerNames';
import fr from '@/i18n/fr';
import { renderApp } from '@/test/render';
import { resetRouter, router } from '@/test/router';
import { resetApp, testApp } from '@/test/testApp';
import { pressOnFakeClock } from '@/test/pressClock';

pressOnFakeClock();

beforeEach(() => {
  resetApp();
  resetRouter();
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('player sheet', () => {
  it('says why a save failed and reads it with the name field', async () => {
    const said: string[] = [];
    jest.spyOn(AccessibilityInfo, 'announceForAccessibility').mockImplementation((message) => said.push(message));
    await testApp().services.players.save({ name: 'Ana', avatar: 'superhero' });
    await renderApp(<EditPlayerSheet />);

    await fireEvent.changeText(screen.getByLabelText(fr.playerEdit.name), 'ana');
    await userEvent.press(screen.getByRole('button', { name: fr.playerEdit.addButton }));

    expect(await screen.findByText(fr.errors.nameTaken)).toBeOnTheScreen();
    expect(said).toContain(fr.errors.nameTaken);
    expect(screen.getByHintText(`${fr.errors.nameTaken} ${fr.common.maxCharacters(SEAT_NAME_MAX_LENGTH)}`)).toBe(
      screen.getByLabelText(fr.playerEdit.name)
    );
  });

  it('saves the avatar picked for a new player, among every avatar offered as a radio', async () => {
    await renderApp(<EditPlayerSheet />);

    await fireEvent.changeText(screen.getByLabelText(fr.playerEdit.name), 'Ana');
    await userEvent.press(screen.getByRole('radio', { name: fr.avatars.names.fox }));
    await userEvent.press(screen.getByRole('button', { name: fr.playerEdit.addButton }));

    await waitFor(() => expect(router.back).toHaveBeenCalled());
    expect(
      testApp()
        .store.getState()
        .players.map((p) => p.avatar)
    ).toEqual(['fox']);
    expect(screen.getAllByRole('radio')).toHaveLength(AVATARS.length);
  });

  it('closes the sheet from « Annuler » and saves nothing', async () => {
    await renderApp(<EditPlayerSheet />);
    await fireEvent.changeText(screen.getByLabelText(fr.playerEdit.name), 'Ana');

    await userEvent.press(screen.getByRole('button', { name: fr.common.cancel }));

    expect(router.back).toHaveBeenCalledTimes(1);
    expect(testApp().store.getState().players).toEqual([]);
  });

  it('writes no name under the avatars, only the chosen one after the heading, where no name can be cut', async () => {
    await renderApp(<EditPlayerSheet />);

    await userEvent.press(screen.getByRole('radio', { name: fr.avatars.names.fox }));

    expect(screen.getByText(fr.common.labelled(fr.playerEdit.avatar, fr.avatars.names.fox))).toBeOnTheScreen();
    expect(screen.queryByText(fr.avatars.names.panda)).not.toBeOnTheScreen();
    expect(screen.getByRole('radio', { name: fr.avatars.names.fox })).toBeChecked();
  });
});
