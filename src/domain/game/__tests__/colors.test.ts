import { describe, expect, it } from '@jest/globals';
import { distinctColors, isColorChoice, PALETTE_SIZE, withLiveColors, wrapToPalette } from '@/domain/game/colors';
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

describe('isColorChoice', () => {
  it.each([0, 3, 12])('accepts the palette place %s', (place) => {
    expect(isColorChoice(place)).toBe(true);
  });

  it.each([-1, 2.5, NaN, '3', '#86AEE0', null, undefined])('refuses %p', (value) => {
    expect(isColorChoice(value)).toBe(false);
  });
});

describe('wrapToPalette', () => {
  it.each([
    ['keeps a place inside the palette', 3, 3],
    ['wraps a place past the last one round to the start', 13, 3],
    ['wraps a negative place round from the end', -1, PALETTE_SIZE - 1],
  ])('%s', (_rule, place, expected) => {
    expect(wrapToPalette(place, PALETTE_SIZE)).toBe(expected);
  });
});

describe('distinctColors', () => {
  it('keeps the first seat on a colour and moves later ones to a free colour', () => {
    const seats = [
      { n: 'j1', color: 0 },
      { n: 'j2', color: 1 },
      { n: 'guest', color: 1 },
    ];
    expect(distinctColors(seats, 6).map((s) => s.color)).toEqual([0, 1, 2]);
  });

  it('never takes the colour of a later seat for an earlier duplicate', () => {
    const seats = [{ color: 0 }, { color: 0 }, { color: 1 }];

    expect(distinctColors(seats, 6).map((s) => s.color)).toEqual([0, 2, 1]);
  });

  it('leaves distinct colours alone', () => {
    const seats = [{ color: 3 }, { color: 0 }];
    expect(distinctColors(seats, 6)).toEqual(seats);
  });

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

  it('shows registered players in the colour of their current avatar, guests keep theirs', () => {
    const live = withLiveColors(
      g,
      [
        { id: toPlayerId('pa'), avatar: 'astronaut' },
        { id: toPlayerId('pb'), avatar: 'alien' },
      ],
      10
    );
    expect(live.participants.map((p) => p.color)).toEqual([5, 1, 2]);
  });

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
