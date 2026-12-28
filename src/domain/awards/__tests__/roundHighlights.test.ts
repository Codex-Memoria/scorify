import { describe, expect, it } from '@jest/globals';
import { gameHighlights, highlightVariant, latestHighlight } from '@/domain/awards/roundHighlights';
import type { Game, Rules } from '@/domain/game/types';
import { toGameId } from '@/domain/game/ids';
import { aGame } from '@/test/aGame';

type Rounds = Record<string, number>[];

const game = (rounds: Rounds, rules: Partial<Rules> = {}, seats = ['a', 'b', 'c']): Game => aGame({ rounds, rules, guests: seats });

describe('latestHighlight', () => {
  it('says nothing after the first round', () => {
    expect(latestHighlight(game([{ a: 5 }]))).toBeUndefined();
  });

  it('tells nothing of a finish order, one round of places whose last seat scoring alone 0 is no blank round', () => {
    const ranked = game([{ a: 2, b: 1, c: 0 }], { calculator: 'finishOrder', allowNegative: false });

    expect(latestHighlight(ranked)).toBeUndefined();
    expect(gameHighlights(ranked)).toEqual([]);
  });

  it('announces a new leader before anything else', () => {
    expect(latestHighlight(game([{ a: 5 }, { b: 10 }]))).toEqual({ id: 'takesLead', participantId: 'b' });
  });

  it('announces a leader caught up', () => {
    expect(latestHighlight(game([{ a: 5 }, { b: 5 }]))).toEqual({ id: 'caughtUp', participantId: 'a' });
  });

  it('does not call a leader caught when they fall below a new tie at the top', () => {
    const rounds: Rounds = [
      { a: 10, b: 5, c: 5 },
      { a: -10, b: 1, c: 1 },
    ];
    expect(latestHighlight(game(rounds))).toEqual({ id: 'bigDrop', participantId: 'a', value: 2 });
  });

  it('counts rounds won in a row', () => {
    expect(latestHighlight(game([{ a: 5 }, { a: 5 }, { a: 5 }]))).toEqual({ id: 'roundStreak', participantId: 'a', value: 3 });
  });

  it('spots the best round so far', () => {
    const rounds: Rounds = [
      { a: 8, b: 4, c: 1 },
      { a: 8, b: 4, c: 5 },
      { a: 1, b: 2, c: 9 },
    ];
    expect(latestHighlight(game(rounds))).toEqual({ id: 'bestRoundYet', participantId: 'c', value: 9 });
  });

  it('spots the best round so far the other way round when the lowest wins', () => {
    const low: Rounds = [
      { a: 1, b: 5, c: 20 },
      { a: 2, b: 2, c: 5 },
      { a: 3, b: 3, c: 0 },
    ];
    expect(latestHighlight(game(low, { winCondition: 'lowest' }))).toEqual({ id: 'bestRoundYet', participantId: 'c', value: 0 });
  });

  describe('at a table of four', () => {
    const seats = ['a', 'b', 'c', 'd'];
    const first = { a: 9, b: 7, c: 6, d: 1 };

    it('tells a big drop', () => {
      expect(latestHighlight(game([first, { b: -7 }], {}, seats))).toEqual({ id: 'bigDrop', participantId: 'b', value: 2 });
    });

    it('tells a big climb', () => {
      expect(latestHighlight(game([first, { d: 7 }], {}, seats))).toEqual({ id: 'bigClimb', participantId: 'd', value: 2 });
    });
  });

  it('names a new last place', () => {
    expect(
      latestHighlight(
        game([
          { a: 3, b: 1, c: 1 },
          { a: 0, b: -5, c: 0 },
        ])
      )
    ).toEqual({ id: 'newLast', participantId: 'b' });
  });

  it('does not tell the last place leaving it when only tied for last now', () => {
    const rounds: Rounds = [
      { a: 10, b: 5, c: 0 },
      { a: 0, b: 0, c: 5 },
    ];
    expect(latestHighlight(game(rounds))).toBeUndefined();
  });

  it('announces everybody tied', () => {
    expect(
      latestHighlight(
        game([
          { a: 3, b: 2, c: 1 },
          { a: 0, b: 1, c: 2 },
        ])
      )
    ).toEqual({ id: 'allTied' });
  });

  describe('between a leader and its chaser', () => {
    const start = { a: 10, b: 8, c: 0 };

    it('tells a leader pulling away', () => {
      expect(latestHighlight(game([start, { a: 4, b: 1, c: 1 }]))).toEqual({ id: 'breakaway', participantId: 'a', value: 5 });
    });

    it('tells a chaser closing in', () => {
      expect(latestHighlight(game([start, { a: 1, b: 2, c: 1 }]))).toEqual({ id: 'gapClosed', participantId: 'b', value: 1 });
    });
  });

  describe('a round worth the whole total before it', () => {
    const seats = ['a', 'b', 'c', 'd'];
    const rounds: Rounds = [
      { a: 20, b: 5, c: 4, d: 3 },
      { a: 1, b: 1, c: 4, d: 0 },
    ];

    it('is spotted', () => {
      expect(latestHighlight(game(rounds, {}, seats))).toEqual({ id: 'doubleUp', participantId: 'c', value: 4 });
    });

    it('is left out where the lowest wins', () => {
      expect(latestHighlight(game(rounds, { winCondition: 'lowest' }, seats))?.id).not.toBe('doubleUp');
    });
  });

  it('tells the last place leaving it before naming the new one', () => {
    expect(
      latestHighlight(
        game([
          { a: 20, b: 5, c: 4 },
          { a: 1, b: 0, c: 2 },
        ])
      )
    ).toEqual({ id: 'leavesLast', participantId: 'c' });
  });

  describe('in a round that goes against a seat', () => {
    const start = { a: 30, b: 20, c: 10 };
    const loss = [start, { a: 1, b: -2, c: 1 }];
    const blank = [start, { a: 1, b: 0, c: 1 }];

    it('marks the heaviest loss', () => {
      expect(latestHighlight(game(loss))).toEqual({ id: 'reverseRound', participantId: 'b', value: 2 });
    });

    it('marks the only blank round', () => {
      expect(latestHighlight(game(blank))).toEqual({ id: 'blankRound', participantId: 'b' });
    });

    it('leaves out the heaviest loss where the lowest wins', () => {
      expect(latestHighlight(game(loss, { winCondition: 'lowest' }))?.id).not.toBe('reverseRound');
    });

    it.each(['molkky', 'darts', 'perPoint'] as const)('leaves out the seat waiting for its turn in a %s game', (calculator) => {
      const turns = game(
        Array.from({ length: 9 }, (_, i) => (i % 2 === 0 ? { a: 10 } : { b: 5 })),
        { calculator },
        ['a', 'b']
      );

      expect(gameHighlights(turns).map((highlight) => highlight.id)).not.toContain('blankRound');
    });

    it('leaves out the only blank round where the lowest wins', () => {
      expect(latestHighlight(game(blank, { winCondition: 'lowest' }))?.id).not.toBe('blankRound');
    });
  });

  it('stays quiet when nothing moves', () => {
    expect(
      latestHighlight(
        game([
          { a: 30, b: 20, c: 10 },
          { a: 1, b: 1, c: 1 },
        ])
      )
    ).toBeUndefined();
  });
});

describe('gameHighlights', () => {
  it('keeps the most telling highlight of each round', () => {
    const rounds: Rounds = [{ a: 3, b: 1, c: 1 }, { b: 5 }, {}, { c: 9 }];
    expect(gameHighlights(game(rounds))).toEqual([
      { id: 'takesLead', participantId: 'b', round: 1 },
      { id: 'takesLead', participantId: 'c', round: 3 },
    ]);
  });
});

describe('highlightVariant', () => {
  it('picks the same variant for the same game, round and highlight', () => {
    const input = { gameId: toGameId('g'), round: 4, id: 'takesLead', variants: 2 } as const;

    expect(highlightVariant(input)).toBe(highlightVariant(input));
  });

  it('spreads its picks over every variant', () => {
    const picks = new Set(Array.from({ length: 40 }, (_, round) => highlightVariant({ gameId: toGameId('g'), round, id: 'takesLead', variants: 3 })));
    expect([...picks].sort()).toEqual([0, 1, 2]);
  });
});
