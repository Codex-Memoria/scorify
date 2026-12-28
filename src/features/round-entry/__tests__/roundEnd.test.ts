import { describe, expect, it } from '@jest/globals';
import { roundDraft, roundSetup } from '@/domain/game/roundDraft';
import { QUICK_RULES } from '@/domain/game/scoring';
import { toGameId, toParticipantId } from '@/domain/game/ids';
import type { Rules, RunningGame } from '@/domain/game/types';
import type { Named } from '@/domain/game/participants';
import type { ParticipantId } from '@/domain/game/ids';
import { BULL } from '@/domain/rulesets/darts/darts';
import { finalRoundNoticeOf, roundEndAfter, roundEndOf, roundEndOfRounds } from '@/features/round-entry/utils/roundEnd';
import { roundConfirmText, roundEndText } from '@/features/round-entry/utils/roundEndText';
import fr from '@/i18n/fr';
import { firstOf } from '@/test/required';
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

describe('roundEndOf', () => {
  it('names who reaches the target, and says nothing while the game goes on', () => {
    expect(endWith(game(100), '120', '40')).toEqual({ reason: 'target', who: ['Ana'], target: 100, outcome: { names: ['Ana'], total: 120 } });
    expect(endWith(game(100), '20', '40')).toBeUndefined();
  });
});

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

  it('flags no team among winners when two teams tie at the top, the verb then agreeing with them', () => {
    const end = teamEnd('120', '120');

    expect(end).toMatchObject({ outcome: { names: ['Les Bleus', 'Les Rouges'], total: 120 } });
    expect(end?.outcome).not.toHaveProperty('team');
  });
});

describe('roundEndOf winner', () => {
  it('names the lowest total when the lowest wins, whoever crosses the target', () => {
    expect(endWith(game(100, { winCondition: 'lowest' }), '120', '40')).toEqual({
      reason: 'target',
      who: ['Ana'],
      target: 100,
      outcome: { names: ['Ben'], total: 40 },
    });
  });

  it('names the seats tied at the top', () => {
    expect(endWith(game(100), '120', '120')).toMatchObject({ outcome: { names: ['Ana', 'Ben'], total: 120 } });
  });

  it('names the winner of the last round', () => {
    expect(endWith(game(undefined, { maxRounds: 1 }), '10', '30')).toEqual({ reason: 'last', outcome: { names: ['Ben'], total: 30 } });
  });

  it('warns of the last round in the words of the game', () => {
    const end = endWith(game(undefined, { maxRounds: 1, calculator: 'babyfoot' }), '10', '3');

    expect(end && roundEndText(fr, end)).toMatch(/^Dernier match/);
  });

  it('says the winner of a lowest-wins game in the confirmation, not the seat that crossed the target', () => {
    const end = endWith(game(100, { winCondition: 'lowest' }), '120', '40');

    expect(end && roundConfirmText(fr, end)).toBe('Ben gagne avec 40.');
  });
});

describe('roundEndOf before every seat has its score', () => {
  it('names no winner while a seat is untyped', () => {
    const g = game(100, { winCondition: 'lowest' });
    const entered = new Set(seatIds('a'));
    const end = roundEndOf(
      g,
      roundDraft(g, { setup: roundSetup(g, undefined), text: bySeat({ a: '120', b: '0' }), entered }),
      (p) => p.guestName ?? ''
    );
    expect(end).toEqual({ reason: 'target', who: ['Ana'], target: 100 });
  });
});

describe('roundEndOf in a finished game', () => {
  it('says nothing: a correction does not end the game a second time', () => {
    const finished = {
      ...game(100),
      status: 'finished' as const,
      endReason: 'target' as const,
      endedAt: 1,
      rounds: [{ index: 1, scores: bySeat({ a: 120, b: 0 }) }],
    };
    const setup = roundSetup(finished, 1);
    const draft = roundDraft(finished, { setup, text: bySeat({ a: '130', b: '0' }), entered: new Set(seatIds('a', 'b')) });

    expect(draft.end.ended).toBe(true);
    expect(roundEndOf(finished, draft, (p) => p.guestName ?? '')).toBeUndefined();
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

  it('warns that validating ends the game, naming the winner on the totals of every round', () => {
    const end = roundEndOf(played, correct(played, '120', '0'), named);

    expect(end).toEqual({ reason: 'target', who: ['Ana', 'Ben'], target: 100, outcome: { names: ['Ben'], total: 600 } });
    expect(end && roundConfirmText(fr, end)).toBe('Ben gagne avec 600.');
  });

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

  it('keeps the stop on the spot of an immediate end', () => {
    const immediate = withRounds(game(100, { onTarget: 'immediate' }), [
      [10, 0],
      [0, 0],
    ]);

    expect(roundEndOf(immediate, correct(immediate, '120', ''), named)).toMatchObject({ reason: 'target', who: ['Ana'], immediate: true });
  });

  describe('with a last turn after the target', () => {
    const mille = (rounds: readonly [number, number][]): RunningGame => withRounds(game(6000, { onTarget: 'oneMoreRound' }), rounds);
    const idle = mille([
      [100, 100],
      [0, 0],
    ]);

    it('says the last turn ends the game when the correction makes the next round the one that played it', () => {
      expect(roundEndOf(idle, correct(idle, '0', '6000'), named)).toEqual({ reason: 'last', outcome: { names: ['Ben'], total: 6000 } });
    });

    it('announces the last turn the correction gives, as for the last round, the game going on', () => {
      const split = mille([
        [0, 0],
        [0, 3000],
      ]);
      const draft = correct(split, '0', '3000');

      expect(roundEndOf(split, draft, named)).toBeUndefined();
      expect(finalRoundNoticeOf(split, draft, named)).toEqual({ by: 'Ben', target: 6000, players: ['Ana'] });
    });
  });
});

describe('roundEndAfter', () => {
  const nameOf = (p: Named) => p.guestName ?? '';
  const [a, b] = firstOf(seatIds('a', 'b'), 2, 'seats');
  const dartsGame = (rules: Partial<Rules>): RunningGame => game(101, { calculator: 'darts', ...rules });

  it('names the winner of a round that reaches the target', () => {
    expect(roundEndAfter(game(100), bySeat({ a: 120, b: 40 }), {}, nameOf)).toEqual({
      reason: 'target',
      who: ['Ana'],
      target: 100,
      outcome: { names: ['Ana'], total: 120 },
    });
  });

  it('says nothing for a round that leaves the game going', () => {
    expect(roundEndAfter(game(100), bySeat({ a: 20, b: 40 }), {}, nameOf)).toBeUndefined();
  });

  it('ends a darts game on the finish its visit records, naming no winner', () => {
    const visit = {
      by: a,
      darts: [
        { sector: 17, ring: 'triple' as const },
        { sector: BULL, ring: 'double' as const },
      ],
    };

    // The scores are only the sheet's first guess: the visit decides, as the service replays it.
    expect(roundEndAfter(dartsGame({}), bySeat({ a: 0, b: 0 }), { darts: visit }, nameOf)).toEqual({
      reason: 'target',
      calculator: 'darts',
      who: ['Ana'],
      target: 101,
    });
  });

  it('says nothing for a visit that finishes nothing', () => {
    const visit = { by: a, darts: [{ sector: 20, ring: 'triple' as const }] };

    expect(roundEndAfter(dartsGame({}), bySeat({ a: 60, b: 0 }), { darts: visit }, nameOf)).toBeUndefined();
  });

  it('ends a darts game on its visit limit', () => {
    const visit = (by: ParticipantId) => ({ by, darts: [{ sector: 5, ring: 'single' as const }] });
    const played = { ...dartsGame({ darts: { visits: 1 } }), rounds: [{ index: 1, scores: bySeat({ a: 5, b: 0 }), darts: visit(a) }] };

    expect(roundEndAfter(played, bySeat({ a: 0, b: 5 }), { darts: visit(b) }, nameOf)).toEqual({ reason: 'last', calculator: 'darts' });
  });

  it('names the last Mölkky player in, who ends the game when the others are out', () => {
    const pin = (index: number) => ({ index, scores: bySeat({ a: 5, b: 0 }), molkky: { by: a, pins: [5] } });
    const miss = (index: number) => ({ index, scores: bySeat({ a: 0, b: 0 }), molkky: { by: b, pins: [] } });
    const played = { ...game(undefined, { calculator: 'molkky' }), rounds: [pin(1), miss(2), pin(3), miss(4), pin(5)] };

    expect(roundEndAfter(played, bySeat({ a: 0, b: 0 }), { molkky: { by: b, pins: [] } }, nameOf)).toEqual({
      reason: 'last',
      calculator: 'molkky',
      outcome: { names: ['Ana'], total: 15 },
    });
  });

  it('names the last Mölkky player in although nobody scored, the shared ranking on 0 naming no one', () => {
    const miss = (by: ParticipantId, index: number) => ({ index, scores: bySeat({ a: 0, b: 0 }), molkky: { by, pins: [] } });
    const played = { ...game(undefined, { calculator: 'molkky' }), rounds: [miss(a, 1), miss(b, 2), miss(a, 3), miss(b, 4)] };

    expect(roundEndAfter(played, bySeat({ a: 0, b: 0 }), { molkky: { by: a, pins: [] } }, nameOf)).toEqual({
      reason: 'last',
      calculator: 'molkky',
      outcome: { names: ['Ben'], total: 0 },
    });
  });

  describe('when the round limit ends a Mölkky game with nobody at the goal and none left in alone', () => {
    const throwsOf = (...throws: readonly (readonly [ParticipantId, ...number[]])[]) =>
      throws.map(([by, ...pins], i) => ({ index: i + 1, scores: bySeat({ a: 0, b: 0 }), molkky: { by, pins } }));
    const limited = (rounds: ReturnType<typeof throwsOf>, maxRounds: number) => ({ ...game(undefined, { calculator: 'molkky', maxRounds }), rounds });
    const lastMiss = { molkky: { by: b, pins: [] } };

    it('names the seat first on the totals, as the ranking does', () => {
      const played = limited(throwsOf([a, 12], [b, 11], [a, 12], [b, 9], [a, 6]), 3);

      expect(roundEndAfter(played, bySeat({ a: 0, b: 0 }), lastMiss, nameOf)).toEqual({
        reason: 'last',
        calculator: 'molkky',
        outcome: { names: ['Ana'], total: 30 },
      });
    });

    it('names the seats level at the top together', () => {
      const played = limited(throwsOf([a, 5]), 1);

      expect(roundEndAfter(played, bySeat({ a: 0, b: 0 }), { molkky: { by: b, pins: [5] } }, nameOf)).toEqual({
        reason: 'last',
        calculator: 'molkky',
        outcome: { names: ['Ana', 'Ben'], total: 5 },
      });
    });

    it('names nobody while no seat has scored, a level table having no first place to name', () => {
      const played = limited(throwsOf([a]), 1);

      expect(roundEndAfter(played, bySeat({ a: 0, b: 0 }), lastMiss, nameOf)).toEqual({ reason: 'last', calculator: 'molkky' });
    });
  });

  it('says nothing in a finished game', () => {
    const finished = { ...game(100), status: 'finished' as const, endReason: 'manual' as const, endedAt: 1 };

    expect(roundEndAfter(finished, bySeat({ a: 120, b: 0 }), {}, nameOf)).toBeUndefined();
  });

  describe('for a round that replaces one', () => {
    const played = (...points: readonly number[]): RunningGame => ({
      ...game(100),
      rounds: points.map((a, index) => ({ index: index + 1, scores: bySeat({ a, b: 0 }) })),
    });

    it('counts the round replaced once, and not as one more round', () => {
      expect(roundEndAfter(played(90), bySeat({ a: 20, b: 0 }), { replaceIndex: 1 }, nameOf)).toBeUndefined();
    });

    it('names who reaches the target through the replacement of an earlier round', () => {
      expect(roundEndAfter(played(30, 30), bySeat({ a: 90, b: 0 }), { replaceIndex: 1 }, nameOf)).toEqual({
        reason: 'target',
        who: ['Ana'],
        target: 100,
        outcome: { names: ['Ana'], total: 120 },
      });
    });
  });
});

describe('roundEndOfRounds', () => {
  it('works out the end from the rounds a save would leave, whatever it did to them', () => {
    const rounds = [{ index: 1, scores: bySeat({ a: 120, b: 0 }) }];

    expect(roundEndOfRounds(game(100), rounds, (p) => p.guestName ?? '')).toMatchObject({ reason: 'target', who: ['Ana'] });
  });
});

describe('a target that gives a last turn', () => {
  // Ana plays before Ben: Ben reaching the target gives Ana a last turn, Ana reaching it gives Ben none.
  const mille = (rounds: RunningGame['rounds'] = [], rules: Partial<Rules> = {}): RunningGame => ({
    ...game(6000, { onTarget: 'oneMoreRound', ...rules }),
    rounds,
  });
  const named = (p: Named) => p.guestName ?? '';
  const draftOf = (g: RunningGame, a: string, b: string) =>
    roundDraft(g, { setup: roundSetup(g, undefined), text: bySeat({ a, b }), entered: new Set(seatIds('a', 'b')) });
  const afterBen = [{ index: 1, scores: bySeat({ a: 100, b: 6000 }) }];

  it('announces who plays the last turn when a round brings the last seat to the target, the game going on', () => {
    const draft = draftOf(mille(), '0', '6000');

    expect(roundEndOf(mille(), draft, named)).toBeUndefined();
    expect(finalRoundNoticeOf(mille(), draft, named)).toEqual({ by: 'Ben', target: 6000, players: ['Ana'] });
  });

  it('flags the notice when a team is among those it names', () => {
    const teams = {
      ...mille(),
      participants: [
        { id: toParticipantId('a'), guestName: 'Ana', color: 0 as const },
        { id: toParticipantId('b'), teamName: 'Les Bleus', members: [{ guestName: 'Ben' }, { guestName: 'Cléo' }], color: 1 as const },
      ],
    };
    const teamNamed = (p: Named) => p.teamName ?? p.guestName ?? '';

    expect(finalRoundNoticeOf(teams, draftOf(teams, '0', '6000'), teamNamed)).toEqual({
      by: 'Les Bleus',
      target: 6000,
      players: ['Ana'],
      team: true,
    });
  });

  it('ends the game with the round that brings the first seat to the target, the others having played theirs', () => {
    const draft = draftOf(mille(), '6000', '0');

    expect(finalRoundNoticeOf(mille(), draft, named)).toBeUndefined();
    expect(roundEndOf(mille(), draft, named)).toMatchObject({ reason: 'target', who: ['Ana'] });
  });

  it('says it is the last round while the last turn is typed, the winner named once every seat is', () => {
    const g = mille(afterBen);

    expect(roundEndOf(g, draftOf(g, '0', '0'), named)).toEqual({ reason: 'last', outcome: { names: ['Ben'], total: 6000 } });
    expect(finalRoundNoticeOf(g, draftOf(g, '0', '0'), named)).toBeUndefined();
  });

  it('says neither while the last turn leaves nobody at the target: the game goes on', () => {
    const g = mille(afterBen);
    const draft = draftOf(g, '0', '-6000');

    expect(roundEndOf(g, draft, named)).toBeUndefined();
    expect(finalRoundNoticeOf(g, draft, named)).toBeUndefined();
  });

  it('says the game stops on the spot for a round that reaches the target after a last turn left nobody there', () => {
    const resumed = mille([...afterBen, { index: 2, scores: bySeat({ a: 0, b: -6000 }) }]);

    expect(roundEndOf(resumed, draftOf(resumed, '0', '6000'), named)).toMatchObject({ reason: 'target', who: ['Ben'], immediate: true });
  });

  it('says the game stops on the spot with the immediate end', () => {
    const immediate = game(6000, { onTarget: 'immediate' });

    expect(roundEndOf(immediate, draftOf(immediate, '6000', '0'), named)).toMatchObject({ reason: 'target', who: ['Ana'], immediate: true });
  });

  it('confirms the end of the last turn from the service, and nothing for the round that gives it', () => {
    expect(roundEndAfter(mille(), bySeat({ a: 0, b: 6000 }), {}, named)).toBeUndefined();
    expect(roundEndAfter(mille(afterBen), bySeat({ a: 0, b: 0 }), {}, named)).toEqual({
      reason: 'last',
      outcome: { names: ['Ben'], total: 6000 },
    });
  });
});
