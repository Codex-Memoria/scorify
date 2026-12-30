import { describe, expect, it } from '@jest/globals';
import { roundDraft, roundSetup } from '@/domain/game/roundDraft';
import { QUICK_RULES } from '@/domain/game/scoring';
import { toGameId, toParticipantId } from '@/domain/game/ids';
import type { Rules, RunningGame } from '@/domain/game/types';
import type { Named } from '@/domain/game/participants';
import { roundEndAfter, roundEndOf } from '@/features/round-entry/utils/roundEnd';
import { roundEndText } from '@/features/round-entry/utils/roundEndText';
import fr from '@/i18n/fr';
import { bySeat, seatIds } from '@/test/seats';

const game = (targetScore?: number, rules: Partial<Rules> = {}): RunningGame => ({
  id: toGameId('g'),
  templateId: null,
  name: 'Test',
  rulesSnapshot: { ...QUICK_RULES, ...rules, ...(targetScore === undefined ? {} : { targetScore }) },
  participants: [
    { id: toParticipantId('a'), guestName: 'Ana', color: 0 },
    { id: toParticipantId('b'), guestName: 'Ben', color: 1 },
  ],
  rounds: [],
  status: 'running',
  startedAt: 0,
});
const endWith = (g: RunningGame, a: string, b: string) => {
  const entered = new Set(seatIds('a', 'b'));
  return roundEndOf(g, roundDraft(g, { setup: roundSetup(g, undefined), text: bySeat({ a, b }), entered }), (p) => p.guestName ?? '');
};

describe('roundEndOf with teams', () => {
  const teams: RunningGame = {
    ...game(100),
    participants: [
      { id: toParticipantId('a'), teamName: 'Les Bleus', members: [{ guestName: 'Ana' }, { guestName: 'Cléo' }], color: 0 },
      { id: toParticipantId('b'), teamName: 'Les Rouges', members: [{ guestName: 'Ben' }, { guestName: 'Dan' }], color: 1 },
    ],
  };
  const teamEnd = (a: string, b: string) => {
    const entered = new Set(seatIds('a', 'b'));
    return roundEndOf(teams, roundDraft(teams, { setup: roundSetup(teams, undefined), text: bySeat({ a, b }), entered }), (p) => p.teamName ?? '');
  };

  it('flags a team that reaches the target and wins, a name no verb of the sentence may follow', () => {
    expect(teamEnd('120', '40')).toEqual({
      reason: 'target',
      who: ['Les Bleus'],
      target: 100,
      team: true,
      outcome: { names: ['Les Bleus'], total: 120, team: true },
    });
  });
});

describe('roundEndOf winner', () => {
  it('names the winner of the last round', () => {
    expect(endWith(game(undefined, { maxRounds: 1 }), '10', '30')).toEqual({ reason: 'last', outcome: { names: ['Ben'], total: 30 } });
  });
});

describe('roundEndOf for a corrected earlier round', () => {
  const named = (p: Named) => p.guestName ?? '';
  const withRounds = (g: RunningGame, rounds: readonly [number, number][]): RunningGame => ({
    ...g,
    rounds: rounds.map(([a, b], i) => ({ index: i + 1, scores: bySeat({ a, b }) })),
  });
  const correct = (g: RunningGame, a: string, b: string) =>
    roundDraft(g, { setup: roundSetup(g, 1), text: bySeat({ a, b }), entered: new Set(seatIds('a', 'b')) });
  const played = withRounds(game(100), [
    [10, 0],
    [0, 600],
  ]);

  it('names no winner while a score is unreadable, the warning saying only that the game ends', () => {
    const end = roundEndOf(played, correct(played, '120', ''), named);

    expect(end).toEqual({ reason: 'target', who: ['Ana', 'Ben'], target: 100 });
    expect(end && roundEndText(fr, end)).toBe('Ana et Ben franchissent 100 : la partie se termine à la validation.');
  });

  it('says nothing while the corrected totals stay under the target', () => {
    const quiet = withRounds(game(100), [
      [10, 0],
      [0, 60],
    ]);

    expect(roundEndOf(quiet, correct(quiet, '20', '0'), named)).toBeUndefined();
  });
});

describe('a target that gives a last turn', () => {
  // Ana plays before Ben: Ben reaching the target gives Ana a last turn, Ana reaching it gives Ben none.
  const mille = (rounds: RunningGame['rounds'] = [], rules: Partial<Rules> = {}): RunningGame => ({
    ...game(6000, { onTarget: 'oneMoreRound', ...rules }),
    rounds,
  });
  const named = (p: Named) => p.guestName ?? '';
  const afterBen = [{ index: 1, scores: bySeat({ a: 100, b: 6000 }) }];

  it('confirms the end of the last turn from the service, and nothing for the round that gives it', () => {
    expect(roundEndAfter(mille(), bySeat({ a: 0, b: 6000 }), {}, named)).toBeUndefined();
    expect(roundEndAfter(mille(afterBen), bySeat({ a: 0, b: 0 }), {}, named)).toEqual({
      reason: 'last',
      outcome: { names: ['Ben'], total: 6000 },
    });
  });
});
