import React from 'react';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { screen, userEvent } from '@testing-library/react-native';
import MolkkySheet from '@/features/round-entry/molkky/screens/MolkkySheetScreen';
import { molkkyStateOf, throwScores } from '@/domain/rulesets/molkky/molkky';
import { QUICK_RULES, totals } from '@/domain/game/scoring';
import type { ParticipantId } from '@/domain/game/ids';
import type { Game, MolkkyThrow } from '@/domain/game/types';
import fr from '@/i18n/fr';
import { heardAnnouncements } from '@/test/a11y';
import { atLargestText } from '@/test/atLargestText';
import { styleOf } from '@/test/hostElements';
import { endConfirmation } from '@/test/endConfirmation';
import { renderApp } from '@/test/render';
import { resetRouter, router, setParams } from '@/test/router';
import { roundAddedBy } from '@/test/roundAddedBy';
import { resetApp, testApp } from '@/test/testApp';
import { required } from '@/test/required';
import { seatIdsOf } from '@/test/seats';
import { pressOnFakeClock } from '@/test/pressClock';

const throwOf = (by: ParticipantId, ...pins: number[]): MolkkyThrow => ({ by, pins });

/** Submits `throws` one after the other, each scored against the throws before it. */
async function playThrows(game: Game, throws: readonly MolkkyThrow[]): Promise<void> {
  const ids = game.participants.map((p) => p.id);
  let played = game;
  for (const t of throws) {
    played = await testApp().services.games.submitRound(game.id, throwScores({ ids, state: molkkyStateOf(played), throwing: t }), { molkky: t });
  }
}

/** A table of three, Bruno at 47 to throw. */
async function openSheet() {
  const game = await testApp().services.games.start({
    templateId: null,
    name: 'Mölkky',
    rules: { ...QUICK_RULES, calculator: 'molkky', targetScore: 50 },
    participants: ['Alice', 'Bruno', 'Chloé'].map((guestName, color) => ({ guestName, color })),
  });
  const [a, b, c] = seatIdsOf(game, 3);
  // Alice 32 (one miss), Bruno 47, Chloé 20 with two misses in a row; Alice threw last.
  await playThrows(game, [
    throwOf(a, 12),
    throwOf(b, 12),
    throwOf(c, 10),
    throwOf(a, 10),
    throwOf(b, 12),
    throwOf(c, 10),
    throwOf(a, 5),
    throwOf(b, 12),
    throwOf(c),
    throwOf(a, 5),
    throwOf(b, 11),
    throwOf(c),
    throwOf(a),
  ]);
  setParams({ id: game.id });
  await renderApp(<MolkkySheet />);
  return { ids: [a, b, c], game };
}

pressOnFakeClock();

beforeEach(() => {
  resetApp();
  resetRouter();
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('Mölkky sheet', () => {
  it('closes from its header', async () => {
    await openSheet();

    await userEvent.press(screen.getByRole('button', { name: fr.common.cancel }));

    expect(router.back).toHaveBeenCalledTimes(1);
    expect(router.replace).not.toHaveBeenCalled();
  });

  it('reopens the round in free entry', async () => {
    const { game } = await openSheet();

    await userEvent.press(screen.getByRole('button', { name: fr.tarot.freeEntry }));

    expect(router.replace).toHaveBeenCalledWith({ pathname: '/game/[id]/round', params: { id: game.id } });
    expect(router.back).not.toHaveBeenCalled();
  });

  it('allows a throw to be validated only once a pin is down, and a miss only while none is', async () => {
    await openSheet();
    expect(screen.getByRole('button', { name: 'Valider le lancer' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Lancer raté : aucune quille' })).toBeEnabled();

    await userEvent.press(screen.getByRole('togglebutton', { name: 'Quille 3' }));

    expect(screen.getByRole('button', { name: 'Valider le lancer' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Lancer raté : aucune quille' })).toBeDisabled();
  });

  it('says the points and the pins of the throw as each pin is tapped', async () => {
    await openSheet();
    const said = heardAnnouncements();

    await userEvent.press(screen.getByRole('togglebutton', { name: 'Quille 3' }));
    await userEvent.press(screen.getByRole('togglebutton', { name: 'Quille 5' }));

    expect(said).toEqual([`+3, ${fr.molkky.onePin(3)}`, `+2, ${fr.molkky.severalPins(2)}`]);
  });

  it('shows the winner and takes no more throws on a running game that already holds a winning throw', async () => {
    const game = await testApp().services.games.start({
      templateId: null,
      name: 'Mölkky',
      rules: { ...QUICK_RULES, calculator: 'molkky', targetScore: 50 },
      participants: ['Alice', 'Bruno'].map((guestName, color) => ({ guestName, color })),
    });
    const [a, b] = seatIdsOf(game, 2);
    // Alice at 48 and Bruno at 4, then a throw of two pins brings Alice to 50 without the game being closed.
    await playThrows(game, [
      throwOf(a, 12),
      throwOf(b, 1),
      throwOf(a, 12),
      throwOf(b, 1),
      throwOf(a, 12),
      throwOf(b, 1),
      throwOf(a, 12),
      throwOf(b, 1),
    ]);
    const running = required(testApp().store.getState().games[0], 'game');
    const winning = throwOf(a, 1, 2);
    const ids = [a, b];
    const scores = throwScores({ ids, state: molkkyStateOf(running), throwing: winning });
    testApp()
      .store.getState()
      .putGame({ ...running, rounds: [...running.rounds, { index: running.rounds.length + 1, scores, molkky: winning }] });
    setParams({ id: game.id });

    await renderApp(<MolkkySheet />);

    expect(screen.getByText('Gagne la partie')).toBeOnTheScreen();
    expect(screen.getByText('reste 46')).toBeOnTheScreen();
    expect(screen.queryByText(/^Au lancer/)).toBeNull();
    expect(screen.getByRole('togglebutton', { name: 'Quille 3' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Lancer raté : aucune quille' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Valider le lancer' })).toBeDisabled();
  });

  it('wins at exactly 50 and closes for the end of the game', async () => {
    const { ids } = await openSheet();
    expect(screen.getByText('Lancer · Bruno')).toBeOnTheScreen();
    await userEvent.press(screen.getByRole('togglebutton', { name: 'Quille 3' }));
    expect(screen.getByText('47 + 3 = 50 : Bruno gagne !')).toBeOnTheScreen();
    await userEvent.press(screen.getByRole('button', { name: 'Valider le lancer' }));
    expect((await endConfirmation()).getByText('Bruno gagne avec 50.')).toBeOnTheScreen();
    const round = await roundAddedBy(async () => userEvent.press((await endConfirmation()).getByRole('button', { name: 'Valider et terminer' })));
    expect(testApp().store.getState().games[0]?.status).toBe('finished');
    expect(round.molkky).toEqual({ by: ids[1], pins: [3] });
  });

  it('names the seat first on the totals when the round limit closes the game', async () => {
    const game = await testApp().services.games.start({
      templateId: null,
      name: 'Mölkky',
      rules: { ...QUICK_RULES, calculator: 'molkky', targetScore: 50, maxRounds: 1 },
      participants: ['Alice', 'Bruno'].map((guestName, color) => ({ guestName, color })),
    });
    const [a] = seatIdsOf(game, 1);
    await playThrows(game, [throwOf(a, 5)]);
    setParams({ id: game.id });
    await renderApp(<MolkkySheet />);

    await userEvent.press(screen.getByRole('button', { name: 'Lancer raté : aucune quille' }));

    expect((await endConfirmation()).getByText('Alice gagne avec 5.')).toBeOnTheScreen();
  });

  it('keeps the throw, and saves nothing, when the end is not confirmed', async () => {
    await openSheet();
    await userEvent.press(screen.getByRole('togglebutton', { name: 'Quille 3' }));
    await userEvent.press(screen.getByRole('button', { name: 'Valider le lancer' }));

    await userEvent.press((await endConfirmation()).getByRole('button', { name: 'Revenir au tour' }));

    expect(screen.queryByText('Terminer la partie ?')).toBeNull();
    expect(screen.getByText('47 + 3 = 50 : Bruno gagne !')).toBeOnTheScreen();
    expect(testApp().store.getState().games[0]?.rounds).toHaveLength(13);
  });

  it('counts several pins by how many fell, and drops back to 25 past 50', async () => {
    await openSheet();
    await userEvent.press(screen.getByRole('togglebutton', { name: 'Quille 7' }));
    await userEvent.press(screen.getByRole('togglebutton', { name: 'Quille 9' }));
    expect(screen.getByText('2 quilles : 2 points')).toBeOnTheScreen();
    expect(screen.getByText('47 + 2 = 49, reste 1.')).toBeOnTheScreen();
    await userEvent.press(screen.getByRole('togglebutton', { name: 'Quille 9' }));
    await userEvent.press(screen.getByRole('togglebutton', { name: 'Quille 7' }));
    await userEvent.press(screen.getByRole('togglebutton', { name: 'Quille 12' }));
    expect(screen.getByText('47 + 12 = 59 : dépasse 50, retombe à 25.')).toBeOnTheScreen();
  });

  it('stays open for the next throw, and puts a player out at the third miss', async () => {
    await openSheet();
    await userEvent.press(screen.getByRole('button', { name: 'Lancer raté : aucune quille' }));
    expect(screen.getByText('Lancer · Chloé')).toBeOnTheScreen();
    expect(router.back).not.toHaveBeenCalled();
    await userEvent.press(screen.getByRole('button', { name: 'Lancer raté : aucune quille' }));
    expect(screen.getByText('Éliminé : 3 ratés de suite')).toBeOnTheScreen();
    expect(screen.getByText('Lancer · Alice')).toBeOnTheScreen();
  });

  it('keeps every total right when a throw before a drop back to 25 is deleted', async () => {
    const game = await testApp().services.games.start({
      templateId: null,
      name: 'Mölkky',
      rules: { ...QUICK_RULES, calculator: 'molkky', targetScore: 50 },
      participants: ['Alice', 'Bruno'].map((guestName, color) => ({ guestName, color })),
    });
    const [a, b] = seatIdsOf(game, 2);
    // Bruno: 10, 22, 34, 46, then 58 drops back to 25.
    await playThrows(game, [
      throwOf(b, 10),
      throwOf(a, 1),
      throwOf(b, 12),
      throwOf(a, 1),
      throwOf(b, 12),
      throwOf(a, 1),
      throwOf(b, 12),
      throwOf(a, 1),
      throwOf(b, 12),
    ]);
    await testApp().services.games.deleteRound(game.id, 1);
    // Without the 10, Bruno goes 12, 24, 36, 48: no drop back.
    expect(totals(required(testApp().store.getState().games[0], 'game'))[b]).toBe(48);
  });

  it('puts each name under its score at the largest text size, where one line is too short for both', async () => {
    atLargestText();
    await openSheet();

    const [first, second] = screen.getAllByText(/^(32|Alice)$/);

    expect(first).toHaveTextContent('32');
    expect(second).toHaveTextContent('Alice');
    expect(styleOf(required(screen.getByText('Lancer · Bruno').parent, 'the throw heading'))).toMatchObject({ flexDirection: 'column' });
  });
});
