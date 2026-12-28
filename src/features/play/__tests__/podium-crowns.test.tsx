import React from 'react';
import { describe, expect, it, jest } from '@jest/globals';
import { screen } from '@testing-library/react-native';
import { toGameId, toParticipantId } from '@/domain/game/ids';
import { QUICK_RULES, ranking } from '@/domain/game/scoring';
import type { FinishedGame } from '@/domain/game/types';
import { PodiumStage } from '@/features/play/components/PodiumStage';
import { podiumEntries } from '@/features/play/utils/podiumPlaces';
import fr from '@/i18n/fr';
import { renderInTheme } from '@/test/renderInTheme';
import { bySeat } from '@/test/seats';
import { classic } from '@/theme/themes';

// The shared icon stand-in draws nothing; this crown says the size and colours it is given.
jest.mock('lucide-react-native', () => {
  const { Text } = jest.requireActual<typeof import('react-native')>('react-native');
  const { createElement } = jest.requireActual<typeof import('react')>('react');
  const Crown = (props: { size: number; color: string; fill: string }) =>
    createElement(Text, null, `crown ${props.size} ${props.color} ${props.fill}`);
  return jest.requireActual<typeof import('@/test/lucide.mock')>('@/test/lucide.mock').iconModule({ Crown });
});

/** One seat (at most four) for each of `scores`, in order. */
function gameOf(scores: readonly number[]): FinishedGame {
  const ids = ['a', 'b', 'c', 'd'].slice(0, scores.length).map(toParticipantId);
  return {
    id: toGameId('g'),
    templateId: null,
    name: 'Skyjo',
    rulesSnapshot: QUICK_RULES,
    participants: ids.map((id, color) => ({ id, guestName: ['Ana', 'Ben', 'Cléo', 'Dan'][color] ?? '', color })),
    rounds: [{ index: 1, scores: bySeat(Object.fromEntries(ids.map((id, i) => [id, scores[i] ?? 0]))) }],
    status: 'finished',
    endReason: 'manual',
    endedAt: 0,
    startedAt: 0,
  };
}

/** What the crowns on screen say, left to right. */
function crownsOnScreen(): string[] {
  return screen.getAllByText(/^crown /).map((crown) => String(crown.props.children));
}

/** The crowns the podium of a game with these scores draws, left to right. */
async function crownsOf(scores: readonly number[], phase: 'live' | 'final'): Promise<string[]> {
  await renderInTheme('classic', <PodiumStage entries={podiumEntries(fr, ranking(gameOf(scores)), QUICK_RULES)} phase={phase} />);
  return crownsOnScreen();
}

const { highlight, silver, bronze } = classic.colors.stage;

describe('podium crowns', () => {
  it('crowns the three places gold, silver and bronze, the first one larger than the others', async () => {
    expect(await crownsOf([40, 30, 20, 10], 'final')).toEqual([
      `crown 22 ${silver} ${silver}`,
      `crown 32 ${highlight} ${highlight}`,
      `crown 22 ${bronze} ${bronze}`,
    ]);
  });

  it('crowns every seat tied for first in gold, and the next seat ranked third in bronze', async () => {
    expect(await crownsOf([40, 40, 20, 10], 'final')).toEqual([
      `crown 32 ${highlight} ${highlight}`,
      `crown 32 ${highlight} ${highlight}`,
      `crown 22 ${bronze} ${bronze}`,
    ]);
  });

  it('crowns the live podium the same way', async () => {
    expect(await crownsOf([40, 30, 20, 10], 'live')).toEqual([
      `crown 22 ${silver} ${silver}`,
      `crown 32 ${highlight} ${highlight}`,
      `crown 22 ${bronze} ${bronze}`,
    ]);
  });
});
