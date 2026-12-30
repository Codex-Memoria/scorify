import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { fireEvent, screen } from '@testing-library/react-native';
import { Platform } from 'react-native';
import fr from '@/i18n/fr';
import { barPaddingBottom } from '@/test/barPaddingBottom';
import { hideKeyboard, showKeyboard } from '@/test/keyboard';
import { pressOnFakeClock } from '@/test/pressClock';
import { resetRouter } from '@/test/router';
import { MILLE_SABORDS_RULES, openRoundSheet, scoreFieldOf } from '@/test/roundSheet';
import { resetApp } from '@/test/testApp';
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

const NOTE = /Nombres entiers, négatifs possibles/;

describe('round sheet with the keyboard up', () => {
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

  it('keeps a gap of its own under the main button', async () => {
    await openRoundSheet();

    await showKeyboard();

    expect(barPaddingBottom(fr.roundWords.round.validate)).toBe(classic.space.xl);
  });
});
