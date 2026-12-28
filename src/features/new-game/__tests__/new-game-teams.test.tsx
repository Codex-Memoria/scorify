import React from 'react';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, screen, userEvent, waitFor } from '@testing-library/react-native';
import { Platform } from 'react-native';
import NewGameScreen from '@/features/new-game/screens/NewGameScreen';
import { SEAT_NAME_MAX_LENGTH } from '@/domain/game/playerNames';
import { QUICK_RULES } from '@/domain/game/scoring';
import fr from '@/i18n/fr';
import { KEYBOARD_HEIGHT_PT, bottomPaddingUnderKeyboard } from '@/test/keyboardPadding';
import { doubleTap, renderApp } from '@/test/render';
import { resetRouter, router, setParams } from '@/test/router';
import { held } from '@/test/held';
import { resetApp, testApp } from '@/test/testApp';
import { toTemplateId } from '@/domain/game/ids';
import { required } from '@/test/required';
import { pressOnFakeClock } from '@/test/pressClock';

pressOnFakeClock();

beforeEach(async () => {
  resetApp();
  resetRouter();
  await testApp().services.templates.save({
    ...QUICK_RULES,
    id: toTemplateId('belote'),
    name: 'Belote',

    teamPlay: true,
    minPlayers: 4,
    maxPlayers: 4,
  });
  for (const name of ['Ana', 'Ben', 'Cléo', 'Dan']) await testApp().services.players.save({ name, avatar: 'superhero' });
  setParams({ templateId: 'belote' });
});

describe('adding someone at the table', () => {
  it('saves a new player by default and seats them', async () => {
    setParams({});
    await renderApp(<NewGameScreen />);
    await userEvent.press(screen.getByRole('button', { name: 'Ajouter' }));
    await fireEvent.changeText(screen.getByLabelText('Prénom'), 'Zoé');
    await userEvent.press(required(screen.getAllByRole('button', { name: 'Ajouter' }).at(-1), 'add button'));
    await waitFor(() =>
      expect(
        testApp()
          .store.getState()
          .players.map((p) => p.name)
      ).toContain('Zoé')
    );
    await waitFor(() => expect(screen.getByRole('checkbox', { name: 'Zoé' })).toBeChecked());
  });

  it('closes the form without saving anyone when nothing is typed', async () => {
    setParams({});
    await renderApp(<NewGameScreen />);
    const saved = testApp().store.getState().players.length;
    await userEvent.press(screen.getByRole('button', { name: 'Ajouter' }));

    // The open form and the seat picker each show a button named « Ajouter »; the form's comes last.
    await userEvent.press(required(screen.getAllByRole('button', { name: 'Ajouter' }).at(-1), 'add button'));

    await waitFor(() => expect(screen.queryByLabelText('Prénom')).toBeNull());
    expect(testApp().store.getState().players).toHaveLength(saved);
  });

  it('saves one player from two taps on Ajouter while the first one saves', async () => {
    setParams({});
    const { db } = testApp();
    const savePlayer = held(db.savePlayer);
    db.savePlayer = savePlayer.action;
    await renderApp(<NewGameScreen />);
    await userEvent.press(screen.getByRole('button', { name: 'Ajouter' }));
    await fireEvent.changeText(screen.getByLabelText('Prénom'), 'Zoé');
    await doubleTap(required(screen.getAllByRole('button', { name: 'Ajouter' }).at(-1), 'add button'));
    savePlayer.release();

    await waitFor(() => expect(screen.queryByLabelText('Prénom')).toBeNull());
    expect(
      testApp()
        .store.getState()
        .players.filter((p) => p.name === 'Zoé')
    ).toHaveLength(1);
  });

  it('adds a guest for this game only when asked', async () => {
    setParams({});
    await renderApp(<NewGameScreen />);
    await userEvent.press(screen.getByRole('button', { name: 'Ajouter' }));
    await userEvent.press(screen.getByRole('radio', { name: 'Invité' }));
    await fireEvent.changeText(screen.getByLabelText('Prénom'), 'Max');
    await userEvent.press(required(screen.getAllByRole('button', { name: 'Ajouter' }).at(-1), 'add button'));
    expect(
      testApp()
        .store.getState()
        .players.map((p) => p.name)
    ).not.toContain('Max');
    expect(screen.getAllByText('Max').length).toBeGreaterThan(0);
  });
});

describe('naming someone at the table', () => {
  it('holds the name to 20 characters, counted under the field', async () => {
    setParams({});
    await renderApp(<NewGameScreen />);
    await userEvent.press(screen.getByRole('button', { name: 'Ajouter' }));

    await fireEvent.changeText(screen.getByLabelText('Prénom'), 'Zoé');

    expect(screen.getByLabelText('Prénom').props.maxLength).toBe(SEAT_NAME_MAX_LENGTH);
    expect(screen.getByText('3 / 20', { includeHiddenElements: true })).toBeOnTheScreen();
    expect(screen.getByHintText(fr.common.maxCharacters(SEAT_NAME_MAX_LENGTH))).toBe(screen.getByLabelText('Prénom'));
  });

  it('explains the dashed avatar only once a guest sits at the table', async () => {
    setParams({});
    await renderApp(<NewGameScreen />);
    await userEvent.press(screen.getByRole('checkbox', { name: 'Ana' }));
    expect(screen.getByText(fr.newGame.hint)).toBeOnTheScreen();

    await userEvent.press(screen.getByRole('button', { name: 'Ajouter' }));
    await userEvent.press(screen.getByRole('radio', { name: 'Invité' }));
    await fireEvent.changeText(screen.getByLabelText('Prénom'), 'Max');
    await userEvent.press(required(screen.getAllByRole('button', { name: 'Ajouter' }).at(-1), 'add button'));

    expect(screen.getByText(`${fr.newGame.hint} ${fr.newGame.guestLegend}`)).toBeOnTheScreen();
  });
});

describe('team line-up', () => {
  it('holds a team name to 20 characters, counted under the field', async () => {
    await renderApp(<NewGameScreen />);
    for (const name of ['Ana', 'Ben', 'Cléo', 'Dan']) await userEvent.press(screen.getByRole('checkbox', { name }));
    await userEvent.press(screen.getByRole('button', { name: /Composer les équipes/ }));

    await fireEvent.changeText(screen.getByLabelText('Nom de l’équipe 1'), 'Nous');

    expect(screen.getByLabelText('Nom de l’équipe 1').props.maxLength).toBe(SEAT_NAME_MAX_LENGTH);
    expect(screen.getByText('4 / 20', { includeHiddenElements: true })).toBeOnTheScreen();
    expect(screen.getAllByHintText(fr.common.maxCharacters(SEAT_NAME_MAX_LENGTH))).toContain(screen.getByLabelText('Nom de l’équipe 1'));
  });

  it('goes through the teams step and starts a game with two teams', async () => {
    await renderApp(<NewGameScreen />);
    for (const name of ['Ana', 'Ben', 'Cléo', 'Dan']) await userEvent.press(screen.getByRole('checkbox', { name }));
    await userEvent.press(screen.getByRole('button', { name: /Composer les équipes/ }));

    expect(screen.getByText('Les équipes')).toBeOnTheScreen();
    // Alternating start: Ana and Cléo together, Ben and Dan together; move Dan over, then back.
    await userEvent.press(screen.getByRole('button', { name: 'Changer Dan d’équipe' }));
    await userEvent.press(screen.getByRole('button', { name: 'Changer Dan d’équipe' }));
    await fireEvent.changeText(screen.getByLabelText('Nom de l’équipe 1'), 'Nous');
    await userEvent.press(screen.getByRole('button', { name: fr.newGame.toRules }));
    await userEvent.press(screen.getByRole('button', { name: /Lancer la partie/ }));

    await waitFor(() => expect(testApp().store.getState().games).toHaveLength(1));
    const game = required(testApp().store.getState().games[0], 'the started game');
    expect(game.participants).toHaveLength(2);
    expect(game.participants[0]?.teamName).toBe('Nous');
    expect(game.participants.map((t) => t.members?.length)).toEqual([2, 2]);
  });

  it('moves both of two players pressed before the first one is drawn in the other team', async () => {
    await renderApp(<NewGameScreen />);
    for (const name of ['Ana', 'Ben', 'Cléo', 'Dan']) await userEvent.press(screen.getByRole('checkbox', { name }));
    await userEvent.press(screen.getByRole('button', { name: /Composer les équipes/ }));
    const [ana, ben] = ['Ana', 'Ben'].map((name) => screen.getByRole('button', { name: `Changer ${name} d’équipe` }));

    await act(async () => {
      await fireEvent.press(required(ana, 'Ana'));
      await fireEvent.press(required(ben, 'Ben'));
    });
    await userEvent.press(screen.getByRole('button', { name: fr.newGame.toRules }));
    await userEvent.press(screen.getByRole('button', { name: /Lancer la partie/ }));

    await waitFor(() => expect(testApp().store.getState().games).toHaveLength(1));
    const [ownId, otherId] = ['Ana', 'Ben'].map(
      (name) =>
        testApp()
          .store.getState()
          .players.find((p) => p.name === name)?.id
    );
    const teamsOf = (id: string | undefined) =>
      testApp()
        .store.getState()
        .games[0]?.participants.findIndex(({ members = [] }) => members.some((m) => m.playerId === id));
    expect([teamsOf(ownId), teamsOf(otherId)]).toEqual([1, 0]);
  });

  it('goes back to the players from the teams', async () => {
    await renderApp(<NewGameScreen />);
    for (const name of ['Ana', 'Ben', 'Cléo', 'Dan']) await userEvent.press(screen.getByRole('checkbox', { name }));
    await userEvent.press(screen.getByRole('button', { name: /Composer les équipes/ }));

    await userEvent.press(screen.getByRole('button', { name: fr.teams.back }));

    expect(screen.queryByText(fr.teams.title)).not.toBeOnTheScreen();
  });

  it('starts the game with the split it had when the teams opened again after a return to the players', async () => {
    await renderApp(<NewGameScreen />);
    for (const name of ['Ana', 'Ben', 'Cléo', 'Dan']) await userEvent.press(screen.getByRole('checkbox', { name }));
    await userEvent.press(screen.getByRole('button', { name: /Composer les équipes/ }));
    await userEvent.press(screen.getByRole('button', { name: 'Changer Dan d’équipe' }));
    await userEvent.press(screen.getByRole('button', { name: fr.teams.back }));
    await userEvent.press(screen.getByRole('button', { name: /Composer les équipes/ }));

    await userEvent.press(screen.getByRole('button', { name: fr.newGame.toRules }));
    await userEvent.press(screen.getByRole('button', { name: /Lancer la partie/ }));

    await waitFor(() => expect(testApp().store.getState().games).toHaveLength(1));
    const game = required(testApp().store.getState().games[0], 'the started game');
    expect(game.participants.map((t) => t.members?.length)).toEqual([3, 1]);
  });

  describe('moving a player from team to team', () => {
    beforeEach(async () => {
      await testApp().services.templates.save({ ...QUICK_RULES, id: toTemplateId('tri'), name: 'Trio', teamPlay: true, teamCount: 3 });
      setParams({ templateId: 'tri' });
      await renderApp(<NewGameScreen />);
      for (const name of ['Ana', 'Ben', 'Cléo']) await userEvent.press(screen.getByRole('checkbox', { name }));
      await userEvent.press(screen.getByRole('button', { name: /Composer les équipes/ }));
    });

    it('moves a player on to the next team', async () => {
      await userEvent.press(screen.getByRole('button', { name: 'Changer Ana d’équipe' }));

      expect(screen.getByText(fr.teams.empty)).toBeOnTheScreen();
    });

    it('rounds a player of the last team to the first', async () => {
      for (let press = 0; press < 2; press++) await userEvent.press(screen.getByRole('button', { name: 'Changer Ana d’équipe' }));

      await userEvent.press(screen.getByRole('button', { name: 'Changer Ana d’équipe' }));

      expect(screen.queryByText(fr.teams.empty)).not.toBeOnTheScreen();
    });
  });
});

describe('the keyboard on the set-up steps', () => {
  beforeEach(() => {
    jest.replaceProperty(Platform, 'OS', 'android');
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('lifts the players step, footer included, above the keyboard', async () => {
    await renderApp(<NewGameScreen />);

    expect(await bottomPaddingUnderKeyboard(screen.getByRole('button', { name: /Composer les équipes/ }))).toBe(KEYBOARD_HEIGHT_PT);
  });

  it('lifts the teams step, footer included, above the keyboard', async () => {
    await renderApp(<NewGameScreen />);
    for (const name of ['Ana', 'Ben', 'Cléo', 'Dan']) await userEvent.press(screen.getByRole('checkbox', { name }));
    await userEvent.press(screen.getByRole('button', { name: /Composer les équipes/ }));

    expect(await bottomPaddingUnderKeyboard(screen.getByRole('button', { name: fr.newGame.toRules }))).toBe(KEYBOARD_HEIGHT_PT);
  });
});

describe('starting the game', () => {
  it('waits on the start button with what the table lacks, and starts nothing from it', async () => {
    await renderApp(<NewGameScreen />);
    await userEvent.press(screen.getByRole('checkbox', { name: 'Ana' }));

    await userEvent.press(screen.getByRole('button', { name: fr.common.labelled(fr.teams.next, fr.newGame.tooFew(4)) }));

    expect(screen.queryByText(fr.teams.title)).not.toBeOnTheScreen();
  });

  it('waits on the teams step’s button while a team has no player, and starts no game from it', async () => {
    await renderApp(<NewGameScreen />);
    for (const name of ['Ana', 'Ben', 'Cléo', 'Dan']) await userEvent.press(screen.getByRole('checkbox', { name }));
    await userEvent.press(screen.getByRole('button', { name: /Composer les équipes/ }));
    // Alternating start: Ben and Dan make the second team; moving both empties it.
    for (const name of ['Ben', 'Dan']) await userEvent.press(screen.getByRole('button', { name: `Changer ${name} d’équipe` }));

    await userEvent.press(screen.getByRole('button', { name: fr.common.labelled(fr.newGame.toRules, fr.teams.teamWithoutPlayer) }));

    expect(testApp().store.getState().games).toHaveLength(0);
  });

  it('says on the rules step’s button that the game is starting while its start is pending', async () => {
    const { db } = testApp();
    db.saveGame = held(db.saveGame).action;
    await renderApp(<NewGameScreen />);
    for (const name of ['Ana', 'Ben', 'Cléo', 'Dan']) await userEvent.press(screen.getByRole('checkbox', { name }));
    await userEvent.press(screen.getByRole('button', { name: /Composer les équipes/ }));

    await userEvent.press(screen.getByRole('button', { name: fr.newGame.toRules }));
    await userEvent.press(screen.getByRole('button', { name: /Lancer la partie/ }));

    expect(screen.getByRole('button', { name: fr.newGame.launching })).toBeOnTheScreen();
  });

  it('starts one game from two taps that land before the button is disabled', async () => {
    setParams({});
    const { db } = testApp();
    const saveGame = held(db.saveGame);
    db.saveGame = saveGame.action;
    await renderApp(<NewGameScreen />);
    await userEvent.press(screen.getByRole('checkbox', { name: 'Ana' }));
    await userEvent.press(screen.getByRole('button', { name: fr.newGame.toRules }));
    await doubleTap(screen.getByRole('button', { name: /Lancer la partie/ }));
    saveGame.release();

    await waitFor(() => expect(router.replace).toHaveBeenCalled());
    expect(testApp().store.getState().games).toHaveLength(1);
  });
});

describe('leaving the new game', () => {
  it('goes back from the back button of the players step', async () => {
    await renderApp(<NewGameScreen />);

    await userEvent.press(screen.getByRole('button', { name: fr.newGame.changeGame }));

    expect(router.back).toHaveBeenCalledTimes(1);
  });
});
