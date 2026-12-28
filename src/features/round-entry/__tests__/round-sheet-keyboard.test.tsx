import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { fireEvent, screen, userEvent } from '@testing-library/react-native';
import { Platform } from 'react-native';
import { getCatalogGame } from '@/catalog/entries';
import fr from '@/i18n/fr';
import { barPaddingBottom } from '@/test/barPaddingBottom';
import { hideKeyboard, showKeyboard } from '@/test/keyboard';
import { KEYBOARD_HEIGHT_PT, bottomPaddingUnderKeyboard } from '@/test/keyboardPadding';
import { pressOnFakeClock } from '@/test/pressClock';
import { required } from '@/test/required';
import { resetRouter } from '@/test/router';
import { MILLE_SABORDS_RULES, openRoundSheet, scoreFieldOf } from '@/test/roundSheet';
import { resetApp, testApp } from '@/test/testApp';
import { classic } from '@/theme/themes';

pressOnFakeClock();

beforeEach(() => {
  resetApp();
  resetRouter();
  jest.replaceProperty(Platform, 'OS', 'android');
});

afterEach(async () => {
  // The Keyboard module remembers the last frame it was given, which the next test would start under.
  await hideKeyboard();
  jest.restoreAllMocks();
});

const SEATS = ['Ana', 'Ben', 'Cléo'] as const;
const NOTE = /Nombres entiers, négatifs possibles/;
const HELP = { name: 'Comment compter les points' };

describe('round sheet with the keyboard up', () => {
  it('folds the guidance on the scores while a field has the keyboard, and shows it again after', async () => {
    await openRoundSheet();
    expect(screen.getByText(NOTE)).toBeOnTheScreen();

    await showKeyboard();
    expect(screen.queryByText(NOTE)).toBeNull();

    await hideKeyboard();
    expect(screen.getByText(NOTE)).toBeOnTheScreen();
  });

  it('keeps what the round stands at, which follows the scores as they are typed, without the guidance or the « Ordre » switch', async () => {
    await openRoundSheet({ rules: { ...MILLE_SABORDS_RULES, roundTotal: 100 } });
    await fireEvent.changeText(scoreFieldOf('Ana'), '30');
    const remaining = fr.round.remaining(fr.format.score(70)).replace(' · ', '');
    const order = { name: fr.round.orderA11y };
    expect(screen.getByText(new RegExp(remaining))).toBeOnTheScreen();

    await showKeyboard();

    expect(screen.getByText(remaining)).toBeOnTheScreen();
    expect(screen.queryByText(NOTE)).toBeNull();
    expect(screen.queryByRole('button', order)).toBeNull();
  });

  it('leaves no note at all when nothing but the guidance was in it', async () => {
    await openRoundSheet();

    await showKeyboard();

    expect(screen.queryByText(NOTE)).toBeNull();
    expect(screen.queryByRole('button', { name: fr.round.orderA11y })).toBeNull();
  });

  it('folds the scoring help with it, and gives it back', async () => {
    const skyjo = required(getCatalogGame('skyjo'), 'catalogue game skyjo');
    await openRoundSheet({ template: await testApp().services.templates.ensureCatalogGame(skyjo, 'fr') });
    expect(screen.getByRole('button', HELP)).toBeOnTheScreen();

    await showKeyboard();
    expect(screen.queryByRole('button', HELP)).toBeNull();

    await hideKeyboard();
    expect(screen.getByRole('button', HELP)).toBeOnTheScreen();
  });

  it('keeps the note while reordering, as it holds the switch back to typing', async () => {
    await openRoundSheet();
    await userEvent.press(screen.getByRole('button', { name: fr.round.orderA11y }));

    await showKeyboard();

    expect(screen.getByRole('button', { name: fr.round.orderDoneA11y })).toBeOnTheScreen();
  });

  it('keeps the step in the hint of each field, for a screen reader', async () => {
    await openRoundSheet();

    await showKeyboard();

    expect(SEATS.map((name) => scoreFieldOf(name).props.accessibilityHint)).toEqual(Array(3).fill('Nombres entiers, négatifs possibles, par 100'));
  });

  it('lifts the scores by the height of the keyboard', async () => {
    await openRoundSheet();

    expect(await bottomPaddingUnderKeyboard(scoreFieldOf('Ana'))).toBe(KEYBOARD_HEIGHT_PT);
  });

  it('keeps a gap of its own under the main button', async () => {
    await openRoundSheet();

    await showKeyboard();

    expect(barPaddingBottom(fr.roundWords.round.validate)).toBe(classic.space.xl);
  });
});
