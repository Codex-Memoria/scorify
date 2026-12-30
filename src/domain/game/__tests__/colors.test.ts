import { describe, expect, it } from '@jest/globals';
import { distinctColors, withLiveColors } from '@/domain/game/colors';
import { toGameId, toParticipantId, toPlayerId } from '@/domain/game/ids';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { Rules, RunningGame } from '@/domain/game/types';

const rules = (over: Partial<Rules> = {}): Rules => ({ ...QUICK_RULES, ...over });

function makeGame(rounds: Record<string, number>[], over: Partial<Rules> = {}, extra: Partial<RunningGame> = {}): RunningGame {
  return {
    id: toGameId('g'),
    templateId: null,
    name: 'Test',
    rulesSnapshot: rules(over),
    participants: [
      { id: toParticipantId('a'), playerId: toPlayerId('pa'), color: 0 },
      { id: toParticipantId('b'), playerId: toPlayerId('pb'), color: 1 },
      { id: toParticipantId('c'), guestName: 'Max', color: 2 },
    ],
    rounds: rounds.map((scores, i) => ({ index: i + 1, scores })),
    status: 'running',
    startedAt: 0,
    ...extra,
  };
}

describe('distinctColors', () => {
  it('repeats colours only once the palette is used up', () => {
    const seats = Array.from({ length: 7 }, () => ({ color: 0 }));
    expect(distinctColors(seats, 6).map((s) => s.color)).toEqual([0, 1, 2, 3, 4, 5, 0]);
  });
});

describe('withLiveColors', () => {
  const g = makeGame(
    [],
    {},
    {
      participants: [
        { id: toParticipantId('a'), playerId: toPlayerId('pa'), color: 0 },
        { id: toParticipantId('b'), playerId: toPlayerId('pb'), color: 1 },
        { id: toParticipantId('c'), guestName: 'Max', color: 2 },
      ],
    }
  );

  it('spreads out a new colour that clashes with another seat, without touching the profile', () => {
    const live = withLiveColors(
      g,
      [
        { id: toPlayerId('pa'), avatar: 'alien' },
        { id: toPlayerId('pb'), avatar: 'slime' },
      ],
      10
    );
    expect(live.participants.map((p) => p.color)).toEqual([1, 0, 2]);
  });

  it('returns the same game when nothing changed', () => {
    expect(
      withLiveColors(
        g,
        [
          { id: toPlayerId('pa'), avatar: 'superhero' },
          { id: toPlayerId('pb'), avatar: 'alien' },
        ],
        10
      )
    ).toBe(g);
  });
});
