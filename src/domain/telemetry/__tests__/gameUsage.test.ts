import { describe, expect, it } from '@jest/globals';
import { toGameId, toParticipantId, toTemplateId } from '@/domain/game/ids';
import { finishGame } from '@/domain/game/lifecycle';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { FinishedGame } from '@/domain/game/types';
import { endUsageOf, gameUsageOf, roundsBandOf } from '@/domain/telemetry/gameUsage';
import { aGame } from '@/test/aGame';

const MINUTE_MS = 60_000;
const ROUND = { a: 1, b: 2, c: 3 };

/** A finished game of the same kind as the others of these tests, under an id of its own. */
const played = (id: number, options: Parameters<typeof aGame>[0] = {}): FinishedGame =>
  finishGame(aGame({ id: toGameId(`played${id}`), rounds: [ROUND], ...options }), 'manual', MINUTE_MS);

describe('the play a game is', () => {
  it.each([
    [0, '1'],
    [1, '2'],
    [2, '3-4'],
    [3, '3-4'],
    [4, '5-9'],
    [8, '5-9'],
    [9, '10+'],
  ])('after %d games finished is in the band %s', (count, play) => {
    const games = Array.from({ length: count }, (_, i) => played(i));

    expect(gameUsageOf(aGame(), games, undefined).play).toBe(play);
  });

  it('counts neither the game itself, nor another game, nor one left open or ended before its first round', () => {
    const game = played(0);
    const others = [
      played(1, { templateId: toTemplateId('t'), name: 'Chez Mamie' }),
      aGame({ id: toGameId('open'), rounds: [ROUND] }),
      played(2, { rounds: [] }),
    ];

    expect(gameUsageOf(game, [game, ...others], undefined).play).toBe('1');
  });
});

describe('the people of a game', () => {
  it('are counted one by one in teams', () => {
    const participants = ['ABC', 'DEF'].map((names, color) => ({
      id: toParticipantId(names),
      color,
      members: [...names].map((guestName) => ({ guestName })),
    }));

    expect(gameUsageOf(aGame({ guests: ['a', 'b'] }), [], undefined).people).toBe('2');
    expect(gameUsageOf(aGame({ participants }), [], undefined).people).toBe('5-6');
  });
});

describe('the rules of a game', () => {
  const USUAL = { ...QUICK_RULES, targetScore: 100 };

  it('say nothing when they are the usual ones', () => {
    expect(gameUsageOf(aGame({ rules: { targetScore: 100 } }), [], USUAL)).toEqual({ play: '1', people: '3-4' });
  });

  it('name what differs, and whether the game is shorter or longer, without the values', () => {
    const usage = gameUsageOf(aGame({ rules: { targetScore: 50, allowNegative: !USUAL.allowNegative } }), [], USUAL);

    expect(usage).toMatchObject({ changed: 'allowNegative,targetScore', length: 'shorter' });
    expect(gameUsageOf(aGame({ rules: { targetScore: 150 } }), [], USUAL)).toMatchObject({ changed: 'targetScore', length: 'longer' });
  });

  it('have nothing to differ from in a game the catalogue does not know', () => {
    expect(gameUsageOf(aGame({ rules: { targetScore: 50 } }), [], undefined)).toEqual({ play: '1', people: '3-4' });
  });
});

describe('the end of a game', () => {
  it.each([
    [0, '0'],
    [1, '1'],
    [5, '2-5'],
    [6, '6-10'],
    [20, '11-20'],
    [21, '21+'],
  ])('puts %d rounds in the band %s', (count, band) => {
    expect(roundsBandOf(aGame({ rounds: Array.from({ length: count }, () => ROUND) }))).toBe(band);
  });

  it.each([
    [14, '0-14'],
    [15, '15-29'],
    [59, '30-59'],
    [119, '60-119'],
    [600, '120+'],
  ])('puts %d minutes in the band %s', (minutes, band) => {
    const game = finishGame(aGame({ rounds: [ROUND] }), 'target', minutes * MINUTE_MS);

    expect(endUsageOf(game)).toEqual({ rounds: '1', minutes: band, end: 'target' });
  });
});
