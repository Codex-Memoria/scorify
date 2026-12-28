import React from 'react';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, screen, userEvent, within } from '@testing-library/react-native';
import WhoStartsScreen from '@/features/play/screens/WhoStartsScreen';
import { QUICK_RULES } from '@/domain/game/scoring';
import fr from '@/i18n/fr';
import { animatedStyleOf } from '@/test/animatedStyle';
import type { HostElement } from '@/test/hostElements';
import { renderApp } from '@/test/render';
import { required } from '@/test/required';
import { resetRouter, setParams } from '@/test/router';
import { resetApp, testApp } from '@/test/testApp';

async function openScreen() {
  const game = await testApp().services.games.start({
    templateId: null,
    name: 'Skyjo',
    rules: QUICK_RULES,
    participants: ['Alice', 'Bruno', 'Chloé', 'David'].map((guestName, color) => ({ guestName, color })),
  });
  setParams({ id: game.id });
  await renderApp(<WhoStartsScreen />);
}

const wait = (ms: number) => act(() => jest.advanceTimersByTime(ms));
// Under fake timers, userEvent moves the clock itself between press-in and press-out.
const press = (element: Parameters<typeof userEvent.press>[0]) => userEvent.setup({ advanceTimers: jest.advanceTimersByTime }).press(element);

/** The face of the coin on the felt: hidden from assistive technology, and the first side's name in the tree, before the call options. */
const coinFace = (): HostElement => required(screen.getAllByText(fr.whoStarts.heads, { includeHiddenElements: true })[0], 'the coin face');

beforeEach(() => {
  resetApp();
  resetRouter();
  jest.useFakeTimers();
});

afterEach(() => {
  jest.useRealTimers();
});

describe('Who starts', () => {
  it('tosses the coin and says whether the call won', async () => {
    await openScreen();
    await press(within(screen.getByLabelText('Ton choix')).getByRole('radio', { name: 'Pile' }));
    testApp().chance.value = 0.7;
    await press(screen.getByRole('button', { name: 'Lancer la pièce' }));
    expect(screen.getByText('Annonce, puis lance')).toBeOnTheScreen();
    await wait(1400);
    expect(screen.getByText('Pile : gagné !')).toBeOnTheScreen();
    expect(screen.getByText('Relancer la pièce')).toBeOnTheScreen();
  });

  it('draws a player after lapping the table', async () => {
    await openScreen();
    await press(screen.getByRole('radio', { name: 'Tirage au sort' }));
    testApp().chance.value = 0.6;
    await press(screen.getByRole('button', { name: 'Tirer au sort' }));
    expect(screen.getByText('Touche « Tirer au sort »')).toBeOnTheScreen();
    await wait(10_000);
    expect(screen.getByText('Chloé commence !')).toBeOnTheScreen();
  });

  it('tosses the coin when the coin itself is touched', async () => {
    await openScreen();
    testApp().chance.value = 0.7;

    await press(coinFace());
    await wait(1400);

    expect(screen.getByText(fr.whoStarts.fell(fr.whoStarts.tails))).toBeOnTheScreen();
  });

  it('lands the coin on the face it shows, a whole number of turns', async () => {
    await openScreen();
    const coin = required(coinFace().parent, 'the coin view');

    await press(screen.getByRole('button', { name: fr.whoStarts.toss }));
    await wait(1400);

    const transform = required(animatedStyleOf(coin).transform, 'the coin transform');
    const turn = transform.find((step) => 'rotateX' in step)?.rotateX;
    const turns = Number.parseFloat(String(turn)) / 360;
    expect(turns).toBe(Math.round(turns));
  });

  it('keeps its main button disabled while the coin flies', async () => {
    await openScreen();

    await press(screen.getByRole('button', { name: fr.whoStarts.toss }));
    expect(screen.getByRole('button', { name: fr.whoStarts.toss })).toBeDisabled();
    await wait(1400);

    expect(screen.getByRole('button', { name: fr.whoStarts.retoss })).toBeEnabled();
  });

  it('keeps its main button disabled while the highlight laps the seats', async () => {
    await openScreen();
    await press(screen.getByRole('radio', { name: fr.whoStarts.modeDraw }));

    await press(screen.getByRole('button', { name: fr.whoStarts.draw }));
    expect(screen.getByRole('button', { name: fr.whoStarts.draw })).toBeDisabled();
    await wait(10_000);

    expect(screen.getByRole('button', { name: fr.whoStarts.redraw })).toBeEnabled();
  });
});
