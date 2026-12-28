import React from 'react';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { screen, userEvent, waitFor } from '@testing-library/react-native';
import DartsSheet from '@/features/round-entry/darts/screens/DartsSheetScreen';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { Dict } from '@/i18n';
import de from '@/i18n/de';
import en from '@/i18n/en';
import es from '@/i18n/es';
import fr from '@/i18n/fr';
import italian from '@/i18n/it';
import nl from '@/i18n/nl';
import pl from '@/i18n/pl';
import pt from '@/i18n/pt';
import { renderApp } from '@/test/render';
import { resetRouter, setParams } from '@/test/router';
import { roundAddedBy } from '@/test/roundAddedBy';
import { resetApp, testApp } from '@/test/testApp';
import { pressOnFakeClock } from '@/test/pressClock';

const LANGUAGES = [
  ['fr', fr],
  ['en', en],
  ['de', de],
  ['es', es],
  ['it', italian],
  ['nl', nl],
  ['pl', pl],
  ['pt', pt],
] as const;

pressOnFakeClock();

beforeEach(() => {
  resetRouter();
});

afterEach(() => {
  jest.restoreAllMocks();
});

/** A dart on the keypad, in the language shown: its ring, then its key. */
async function keypadDart(tr: Dict, ring: 'single' | 'double' | 'triple', key: string): Promise<void> {
  await userEvent.press(screen.getByRole('radio', { name: tr.darts.rings[ring] }));
  await userEvent.press(screen.getByRole('button', { name: key }));
}

describe('Darts sheet in every language', () => {
  it.each(LANGUAGES)('plays a visit, a set-up, a bust and a finish in %s, each key named by its text', async (locale, tr) => {
    resetApp({ phoneLanguages: [locale] });
    const game = await testApp().services.games.start({
      templateId: null,
      name: 'Darts',
      rules: { ...QUICK_RULES, calculator: 'darts', targetScore: 101, darts: {} },
      participants: ['Alice', 'Bruno'].map((guestName, color) => ({ guestName, color })),
    });
    setParams({ id: game.id });
    await renderApp(<DartsSheet />);
    await userEvent.press(screen.getByRole('button', { name: tr.darts.keypad }));

    // Voice control says what it sees: each key's name is its text.
    for (const key of ['20', '25', tr.darts.miss, tr.darts.undo, tr.darts.board]) {
      expect(screen.getByRole('button', { name: key })).toHaveTextContent(key);
    }
    await keypadDart(tr, 'triple', '20');
    expect(screen.getByLabelText(tr.darts.thrownA11y(1, tr.darts.names.triple(20), 60))).toBeOnTheScreen();
    expect(screen.getByText(tr.darts.left(41, 2))).toBeOnTheScreen();
    await userEvent.press(screen.getByRole('button', { name: tr.darts.miss }));
    expect(screen.getByText(tr.darts.setupTitle)).toBeOnTheScreen();
    await keypadDart(tr, 'triple', '20');
    expect(screen.getByText(tr.darts.bust(101))).toBeOnTheScreen();

    await roundAddedBy(() => userEvent.press(screen.getByRole('button', { name: tr.darts.validate })));
    await waitFor(() => expect(screen.getByText(tr.darts.throwOf('Bruno'))).toBeOnTheScreen());
    await keypadDart(tr, 'triple', '17');
    await keypadDart(tr, 'double', tr.darts.short.bullseye);

    expect(screen.getByText(tr.darts.finish('Bruno'))).toBeOnTheScreen();
  });
});
