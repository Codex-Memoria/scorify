import React from 'react';
import { beforeEach, describe, expect, it } from '@jest/globals';
import { screen } from '@testing-library/react-native';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { Game } from '@/domain/game/types';
import { renderInTheme } from '@/test/renderInTheme';
import { required } from '@/test/required';
import { resetRouter } from '@/test/router';
import { ScoreSheetOf } from '@/test/ScoreSheetOf';
import { resetApp, testApp } from '@/test/testApp';

const EIGHT = 8;
const TWELVE = 12;

const nameOf = (i: number): string => `Joueuse${i + 1}`;

async function gameOf(seats: number): Promise<Game> {
  const { services } = testApp();
  const started = await services.games.start({
    templateId: null,
    name: 'Grand groupe',
    rules: { ...QUICK_RULES, maxPlayers: TWELVE },
    participants: Array.from({ length: seats }, (_, i) => ({ guestName: nameOf(i), color: i })),
  });
  await services.games.submitRound(started.id, Object.fromEntries(started.participants.map((p, i) => [p.id, i * 10])));
  return required(
    testApp()
      .store.getState()
      .games.find((g) => g.id === started.id),
    'started game'
  );
}

beforeEach(() => {
  resetApp();
  resetRouter();
});

describe('score sheet of a large group', () => {
  it('lists eight players by their whole name', async () => {
    const game = await gameOf(EIGHT);

    await renderInTheme('classic', <ScoreSheetOf game={game} />);

    for (let i = 0; i < EIGHT; i++) {
      const name = screen.getByText(nameOf(i));
      expect(name).toBeOnTheScreen();
      expect(name.props.numberOfLines).toBeUndefined();
    }
  });

  it('lists twelve players by name too', async () => {
    const game = await gameOf(TWELVE);

    await renderInTheme('classic', <ScoreSheetOf game={game} />);

    expect(Array.from({ length: TWELVE }, (_, i) => screen.queryByText(nameOf(i)) !== null)).toEqual(Array(TWELVE).fill(true));
  });
});
