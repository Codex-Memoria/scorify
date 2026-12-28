import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { fireEvent, screen, userEvent } from '@testing-library/react-native';
import { DeviceEventEmitter, Platform } from 'react-native';
import FinalScoreSheet from '@/features/round-entry/screens/FinalScoreSheetScreen';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { NewSeat, Rules } from '@/domain/game/types';
import fr from '@/i18n/fr';
import { heardAnnouncements } from '@/test/a11y';
import { KEYBOARD_HEIGHT_PT, bottomPaddingUnderKeyboard } from '@/test/keyboardPadding';
import { renderApp } from '@/test/render';
import { resetRouter, router, setParams } from '@/test/router';
import { roundAddedBy } from '@/test/roundAddedBy';
import { resetApp, testApp } from '@/test/testApp';
import { required } from '@/test/required';
import { pressOnFakeClock } from '@/test/pressClock';

const FOUR_GUESTS: readonly NewSeat[] = ['Alice', 'Bruno', 'Chloé', 'David'].map((guestName, color) => ({ guestName, color }));

/** Starts a final-scoring game of `seats` (four guests by default) under `rules`, and opens its end-of-game sheet. */
async function openSheet({ rules = {}, seats = FOUR_GUESTS }: { readonly rules?: Partial<Rules>; readonly seats?: readonly NewSeat[] } = {}) {
  const game = await testApp().services.games.start({
    templateId: null,
    name: '7 Wonders',
    rules: { ...QUICK_RULES, finalScoring: true, quickButtons: true, ...rules },
    participants: seats,
  });
  setParams({ id: game.id });
  await renderApp(<FinalScoreSheet />);
  return game;
}

const type = (who: string, total: string) => fireEvent.changeText(screen.getByLabelText(`Total · ${who}`), total);

/** Types each total in turn, in the order given. */
async function typeAll(totals: Readonly<Record<string, string>>): Promise<void> {
  for (const [who, total] of Object.entries(totals)) await type(who, total);
}

pressOnFakeClock();

beforeEach(() => {
  resetApp();
  resetRouter();
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('End-of-game sheet', () => {
  it('ranks the typed totals and ends the game with them', async () => {
    const game = await openSheet();
    expect(screen.getByText('4 totaux à saisir')).toBeOnTheScreen();
    await typeAll({ Alice: '52', Bruno: '61', Chloé: '48' });
    expect(screen.getByText('1 total à saisir')).toBeOnTheScreen();
    // 5 + 5 × 10 + 2 × 1: the quick bar and the + stepper both add to a total not typed yet.
    await userEvent.press(screen.getByRole('button', { name: 'Ajouter 5 à David' }));
    for (let i = 0; i < 5; i++) await userEvent.press(screen.getByRole('button', { name: 'Ajouter 10 à David' }));
    for (let i = 0; i < 2; i++) await userEvent.press(required(screen.getAllByRole('button', { name: 'Ajouter 1 à David' })[0], 'stepper of David'));
    expect(screen.getByText('Bruno gagne avec 61')).toBeOnTheScreen();
    expect(screen.getByText('1er')).toBeOnTheScreen();

    // Its own button says it ends the game, above the winner it shows: no second question.
    const round = await roundAddedBy(() => userEvent.press(screen.getByRole('button', { name: 'Terminer la partie' })));
    expect(screen.queryByText('Terminer la partie ?')).toBeNull();
    expect(game.participants.map((p) => round.scores[p.id])).toEqual([52, 61, 48, 57]);
  });

  it('draws no quick bar without quick buttons, the buttons around a total staying', async () => {
    await openSheet({ rules: { quickButtons: false } });

    expect(screen.getAllByRole('button', { name: 'Ajouter 1 à David' })).toHaveLength(1);
    expect(screen.queryByRole('button', { name: 'Ajouter 10 à David' })).toBeNull();
  });

  it('says the total a button sets', async () => {
    const said = heardAnnouncements();
    await openSheet();

    await userEvent.press(screen.getByRole('button', { name: 'Ajouter 5 à David' }));

    expect(said).toContain(fr.common.labelled('David', fr.format.score(5)));
  });

  it('says who shares first place on a tie', async () => {
    await openSheet();

    await typeAll({ Alice: '60', Bruno: '60', Chloé: '48', David: '-3' });

    expect(screen.getByText('Égalité en tête : Alice et Bruno')).toBeOnTheScreen();
  });

  it('keeps the verb for a winning player', async () => {
    await openSheet({
      rules: { quickButtons: false },
      seats: [
        { guestName: 'Ana', color: 0 },
        { guestName: 'Ben', color: 1 },
      ],
    });

    await typeAll({ Ana: '13', Ben: '5' });

    expect(screen.getByText('Ana gagne avec 13')).toBeOnTheScreen();
  });

  it('names a winning team without a verb that would agree with its name', async () => {
    await openSheet({
      rules: { quickButtons: false, teamPlay: true },
      seats: [
        { color: 0, teamName: 'Les Bleus', members: [{ guestName: 'Alice' }, { guestName: 'Bruno' }] },
        { color: 1, teamName: 'Les Rouges', members: [{ guestName: 'Chloé' }, { guestName: 'David' }] },
      ],
    });

    await typeAll({ 'Les Bleus': '13', 'Les Rouges': '5' });

    expect(screen.getByText('Victoire : Les Bleus avec 13')).toBeOnTheScreen();
  });

  it('refuses a negative total typed for a game without negative scores', async () => {
    await openSheet({ rules: { allowNegative: false } });
    await typeAll({ Alice: '52', Bruno: '-5', Chloé: '48', David: '57' });

    expect(screen.getByText('Bruno : les scores négatifs ne sont pas autorisés pour ce jeu.')).toBeOnTheScreen();
    await userEvent.press(screen.getByRole('button', { name: 'Terminer la partie' }));
    expect(router.back).not.toHaveBeenCalled();
  });

  it('says what to type above the totals', async () => {
    await openSheet();

    expect(screen.getByText(fr.finalScore.hint)).toBeOnTheScreen();
  });

  it('gives each total field what it takes as its hint', async () => {
    await openSheet({ rules: { scoreStep: 100 } });

    expect(screen.getByLabelText('Total · Alice')).toHaveProp('accessibilityHint', 'Nombres entiers, négatifs possibles, par 100');
  });

  it('closes from its header', async () => {
    await openSheet();

    await userEvent.press(screen.getByRole('button', { name: fr.common.cancel }));

    expect(router.back).toHaveBeenCalledTimes(1);
  });

  it('reopens the round in free entry', async () => {
    const game = await openSheet();

    await userEvent.press(screen.getByRole('button', { name: fr.finalScore.freeEntry }));

    expect(router.replace).toHaveBeenCalledWith({ pathname: '/game/[id]/round', params: { id: game.id } });
  });
});

describe('End-of-game sheet with the keyboard up', () => {
  beforeEach(() => {
    jest.replaceProperty(Platform, 'OS', 'android');
  });

  afterEach(() => {
    // The Keyboard module remembers the last frame it was given, which the next test would start under.
    const frame = { height: 0, screenY: 740, screenX: 0, width: 360 };
    DeviceEventEmitter.emit('keyboardDidHide', { duration: 0, easing: 'keyboard', startCoordinates: frame, endCoordinates: frame });
  });

  it('lifts the totals by the height of the keyboard', async () => {
    await openSheet();

    expect(await bottomPaddingUnderKeyboard(screen.getByLabelText('Total · Alice'))).toBe(KEYBOARD_HEIGHT_PT);
  });
});
