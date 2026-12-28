import React from 'react';
import { beforeEach, describe, expect, it } from '@jest/globals';
import { act, screen, userEvent } from '@testing-library/react-native';
import GameScreen from '@/features/play/screens/GameScreen';
import type { Game, Rules } from '@/domain/game/types';
import { QUICK_RULES } from '@/domain/game/scoring';
import fr from '@/i18n/fr';
import { renderApp } from '@/test/render';
import { resetRouter, setParams } from '@/test/router';
import { seatIdsOf } from '@/test/seats';
import { resetApp, testApp } from '@/test/testApp';

const MILLE_SABORDS: Rules = { ...QUICK_RULES, targetScore: 6000, onTarget: 'oneMoreRound', scoreStep: 100 };
const target = fr.format.score(6000);

/** Starts a game of Ana, Ben and Cléo, in playing order, with the rounds saved, and opens its screen. */
async function openGame(rounds: readonly [number, number, number][], rules: Rules = MILLE_SABORDS): Promise<Game> {
  const { games } = testApp().services;
  const game = await games.start({
    templateId: null,
    name: 'Mille Sabords',
    rules,
    participants: ['Ana', 'Ben', 'Cléo'].map((guestName, color) => ({ guestName, color })),
  });
  const [a, b, c] = seatIdsOf(game, 3);
  for (const [ana, ben, cleo] of rounds) await games.submitRound(game.id, { [a]: ana, [b]: ben, [c]: cleo });
  setParams({ id: game.id });
  await renderApp(<GameScreen />);
  return game;
}

beforeEach(() => {
  resetApp();
  resetRouter();
});

describe('the game screen when a team nears the target', () => {
  it('names the team with no verb that would agree with its name', async () => {
    const { games } = testApp().services;
    const game = await games.start({
      templateId: null,
      name: 'Belote',
      rules: { ...QUICK_RULES, targetScore: 100, teamPlay: true },
      participants: ['Les Bleus', 'Les Rouges'].map((teamName, color) => ({
        teamName,
        color,
        members: [{ guestName: `${teamName} 1` }, { guestName: `${teamName} 2` }],
      })),
    });
    const [blue, red] = seatIdsOf(game, 2);
    await games.submitRound(game.id, { [blue]: 85, [red]: 10 });
    setParams({ id: game.id });
    await renderApp(<GameScreen />);

    expect(screen.getByLabelText('Les Bleus, à 15 points de l’objectif.')).toBeOnTheScreen();
  });
});

describe('the game screen while the next round is the last turn', () => {
  const note = `Cléo franchit ${target} : Ana et Ben jouent un dernier tour.`;

  it('says who reached the target and who plays, as a text', async () => {
    await openGame([[1000, 2000, 6000]]);

    expect(screen.getByLabelText(note)).toHaveProp('accessibilityRole', 'text');
  });

  it('takes the place of the warning that someone nears the target', async () => {
    await openGame([[5500, 0, 6000]]);

    expect(screen.getByLabelText(note)).toBeOnTheScreen();
    expect(screen.queryByText(/de l’objectif/)).toBeNull();
  });

  it('is gone once the last turn leaves nobody at the target, the game going on', async () => {
    const game = await openGame([[1000, 2000, 6000]]);
    const [a, b, c] = seatIdsOf(game, 3);

    await act(() => testApp().services.games.submitRound(game.id, { [a]: 0, [b]: 0, [c]: -6000 }));

    expect(screen.queryByLabelText(note)).toBeNull();
    expect(screen.queryByText(/dernier tour/)).toBeNull();
  });

  it('is not shown on the podium', async () => {
    await openGame([[1000, 2000, 6000]]);

    await userEvent.press(screen.getByRole('radio', { name: fr.game.podium }));

    expect(screen.queryByLabelText(note)).toBeNull();
  });

  it('says nothing before anyone reaches the target', async () => {
    await openGame([[1000, 2000, 5900]]);
    expect(screen.queryByText(/dernier tour/)).toBeNull();
  });
});
