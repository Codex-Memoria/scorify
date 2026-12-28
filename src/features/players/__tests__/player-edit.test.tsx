import React from 'react';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { AccessibilityInfo } from 'react-native';
import { fireEvent, screen, userEvent, waitFor, within } from '@testing-library/react-native';
import EditPlayerSheet from '@/features/players/screens/PlayerEditScreen';
import { avatarPlace } from '@/domain/avatars/avatars';
import { PALETTE_SIZE } from '@/domain/game/colors';
import { SEAT_NAME_MAX_LENGTH } from '@/domain/game/playerNames';
import { QUICK_RULES } from '@/domain/game/scoring';
import fr from '@/i18n/fr';
import { doubleTap, renderApp } from '@/test/render';
import { resetRouter, router, setParams } from '@/test/router';
import { held } from '@/test/held';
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
  it('saves and closes once from two taps while the first one saves', async () => {
    const ana = await testApp().services.players.save({ name: 'Ana', avatar: 'superhero' });
    setParams({ id: ana.id });
    const { db } = testApp();
    const savePlayer = held(db.savePlayer);
    db.savePlayer = savePlayer.action;
    await renderApp(<EditPlayerSheet />);

    await fireEvent.changeText(screen.getByDisplayValue('Ana'), 'Anaïs');
    await doubleTap(screen.getByRole('button', { name: 'Enregistrer' }));
    savePlayer.release();

    await waitFor(() => expect(router.back).toHaveBeenCalled());
    expect(router.back).toHaveBeenCalledTimes(1);
    expect(
      testApp()
        .store.getState()
        .players.map((p) => p.name)
    ).toEqual(['Anaïs']);
  });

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

  it('holds the name to 20 characters, counted under the field and announced once when reached', async () => {
    const said: string[] = [];
    jest.spyOn(AccessibilityInfo, 'announceForAccessibility').mockImplementation((message) => said.push(message));
    await renderApp(<EditPlayerSheet />);
    const field = screen.getByLabelText(fr.playerEdit.name);

    await fireEvent.changeText(field, 'Anastasia');
    await fireEvent.changeText(field, 'Anastasia-Bernadette');

    expect(field.props.maxLength).toBe(SEAT_NAME_MAX_LENGTH);
    expect(screen.getByText('20 / 20', { includeHiddenElements: true })).toBeOnTheScreen();
    expect(screen.getByHintText(fr.common.maxCharacters(SEAT_NAME_MAX_LENGTH))).toBe(field);
    expect(said).toEqual([fr.common.limitReached]);
  });

  it('opens a saved name longer than the limit whole, and saves it as it is', async () => {
    const saved = 'Jean-Baptiste Poquelin de Molière';
    const ana = await testApp().services.players.save({ name: saved, avatar: 'superhero' });
    setParams({ id: ana.id });
    await renderApp(<EditPlayerSheet />);

    expect(screen.getByDisplayValue(saved)).toBeOnTheScreen();
    expect(screen.getByLabelText(fr.playerEdit.name).props.maxLength).toBeGreaterThanOrEqual(saved.length);
    await userEvent.press(screen.getByRole('button', { name: fr.common.save }));

    await waitFor(() => expect(router.back).toHaveBeenCalled());
    expect(
      testApp()
        .store.getState()
        .players.map((p) => p.name)
    ).toEqual([saved]);
  });

  it('saves the colour picked for a new player, among every colour of the palette offered as a radio', async () => {
    await renderApp(<EditPlayerSheet />);

    await fireEvent.changeText(screen.getByLabelText(fr.playerEdit.name), 'Ana');
    await userEvent.press(screen.getByRole('radio', { name: fr.playerEdit.colorA11y(3, PALETTE_SIZE) }));
    expect(screen.getByRole('radio', { name: fr.playerEdit.colorA11y(3, PALETTE_SIZE) })).toBeChecked();
    await userEvent.press(screen.getByRole('button', { name: fr.playerEdit.addButton }));

    await waitFor(() => expect(router.back).toHaveBeenCalled());
    expect(
      testApp()
        .store.getState()
        .players.map((p) => avatarPlace(p.avatar))
    ).toEqual([2]);
    expect(screen.getAllByRole('radio')).toHaveLength(PALETTE_SIZE);
  });

  it('scrolls the colours and keeps the save button in reach under them', async () => {
    await renderApp(<EditPlayerSheet />);

    // No role names a scroll view: the host component is its only trace.
    const inScroll = (node: { type: unknown; parent: unknown } | null): boolean =>
      node !== null && (node.type === 'RCTScrollView' || inScroll(node.parent as typeof node));
    expect(inScroll(screen.getByRole('radio', { name: fr.playerEdit.colorA11y(1, PALETTE_SIZE) }))).toBe(true);
    expect(inScroll(screen.getByRole('button', { name: fr.playerEdit.addButton }))).toBe(false);
  });

  it('deletes the player once confirmed, and keeps the games they played', async () => {
    const ana = await testApp().services.players.save({ name: 'Ana', avatar: 'superhero' });
    await testApp().services.games.start({ templateId: null, name: 'Uno', rules: QUICK_RULES, participants: [{ playerId: ana.id, color: 0 }] });
    setParams({ id: ana.id });
    await renderApp(<EditPlayerSheet />);

    await userEvent.press(screen.getByRole('button', { name: fr.playerEdit.deleteButton }));
    await userEvent.press(await screen.findByRole('button', { name: fr.common.delete }));

    await waitFor(() => expect(testApp().store.getState().players).toEqual([]));
    expect(testApp().store.getState().games).toHaveLength(1);
    // The sheet leaves for the players list, not back: the player's profile, if it opened the sheet, no longer exists.
    expect(router.dismissTo).toHaveBeenCalledTimes(1);
    expect(router.dismissTo).toHaveBeenCalledWith('/players');
    expect(router.back).not.toHaveBeenCalled();
  });

  it('closes the sheet from « Annuler » and saves nothing', async () => {
    await renderApp(<EditPlayerSheet />);
    await fireEvent.changeText(screen.getByLabelText(fr.playerEdit.name), 'Ana');

    await userEvent.press(screen.getByRole('button', { name: fr.common.cancel }));

    expect(router.back).toHaveBeenCalledTimes(1);
    expect(testApp().store.getState().players).toEqual([]);
  });

  it('heads the name field without saying the heading twice', async () => {
    await renderApp(<EditPlayerSheet />);

    expect(screen.getByLabelText(fr.playerEdit.name)).toBeOnTheScreen();
    expect(screen.queryByText(fr.playerEdit.name)).not.toBeOnTheScreen();
    expect(screen.getByText(fr.playerEdit.name, { includeHiddenElements: true })).toBeOnTheScreen();
  });

  it('draws each colour as the badge it gives the player', async () => {
    await renderApp(<EditPlayerSheet />);

    await fireEvent.changeText(screen.getByLabelText(fr.playerEdit.name), 'Ana');

    for (const choice of screen.getAllByRole('radio')) expect(within(choice).getByText('AN', { includeHiddenElements: true })).toBeOnTheScreen();
  });
});
