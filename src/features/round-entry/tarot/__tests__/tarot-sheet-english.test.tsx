import React from 'react';
import { beforeEach, describe, expect, it } from '@jest/globals';
import { screen, userEvent } from '@testing-library/react-native';
import TarotSheet from '@/features/round-entry/tarot/screens/TarotSheetScreen';
import { QUICK_RULES } from '@/domain/game/scoring';
import { renderApp } from '@/test/render';
import { resetRouter, setParams } from '@/test/router';
import { resetApp, testApp } from '@/test/testApp';
import { pressOnFakeClock } from '@/test/pressClock';

pressOnFakeClock();

async function openTarot(): Promise<void> {
  const game = await testApp().services.games.start({
    templateId: null,
    name: 'Tarot',
    rules: { ...QUICK_RULES, allowNegative: true, calculator: 'tarot', roundTotal: 0, rotatingDealer: true },
    participants: ['Ana', 'Ben', 'Cléo', 'Dan'].map((guestName, color) => ({ guestName, color })),
  });
  setParams({ id: game.id });
  await renderApp(<TarotSheet />);
}

beforeEach(() => {
  resetApp({ phoneLanguages: ['en'] });
  resetRouter();
});

describe('Tarot deal sheet in English', () => {
  it('names who deals and who cuts with the punctuation of the language', async () => {
    await openTarot();

    expect(screen.getByText('Deals: Ana')).toBeOnTheScreen();
    expect(screen.getByText(/^Cuts: /)).toBeOnTheScreen();
  });

  it('writes the half-point step with the decimal point, on the button and in its label', async () => {
    await openTarot();

    const plusHalf = screen.getByRole('button', { name: 'Give 0.5 to the attack' });
    expect(plusHalf).toHaveTextContent('+0.5');
    await userEvent.press(plusHalf);

    expect(screen.getByLabelText('Attack’s points')).toHaveDisplayValue('51.5');
  });

  it('explains the petit au bout under its French name', async () => {
    await openTarot();

    expect(screen.getByText('Petit au bout')).toBeOnTheScreen();
    expect(screen.getByText('Who won the last trick, if the Petit was in it?')).toBeOnTheScreen();
  });
});
