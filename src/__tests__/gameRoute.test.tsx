import React from 'react';
import { beforeEach, describe, expect, it } from '@jest/globals';
import { screen } from '@testing-library/react-native';
import GameRoute from '@/app/game/[id]';
import { withCounting } from '@/domain/game/counting';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { Rules } from '@/domain/game/types';
import fr from '@/i18n/fr';
import { renderApp } from '@/test/render';
import { resetRouter, setParams } from '@/test/router';
import { resetApp, testApp } from '@/test/testApp';

async function openRoute(rules: Rules): Promise<void> {
  const game = await testApp().services.games.start({
    templateId: null,
    name: 'Partie',
    rules,
    participants: ['Ana', 'Ben'].map((guestName, color) => ({ guestName, color })),
  });
  setParams({ id: game.id });
  await renderApp(<GameRoute />);
}

beforeEach(() => {
  resetApp();
  resetRouter();
});

describe('the route of a game', () => {
  it('opens a game counted point by point on its counter, which has no round to enter', async () => {
    await openRoute({ ...withCounting(QUICK_RULES, 'perPoint'), targetScore: 10 });

    expect(screen.getByRole('button', { name: fr.perPoint.addA11y(1, 'Ana') })).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: fr.roundWords.round.title(1) })).not.toBeOnTheScreen();
  });

  it('opens any other game on its board', async () => {
    await openRoute(QUICK_RULES);

    expect(screen.getByRole('button', { name: fr.roundWords.round.title(1) })).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: fr.perPoint.addA11y(1, 'Ana') })).not.toBeOnTheScreen();
  });
});
