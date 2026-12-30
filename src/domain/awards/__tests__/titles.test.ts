import { beforeEach, describe, expect, it } from '@jest/globals';
import { rankingOf } from '@/domain/game/scoring';
import type { Scored, TitleId } from '@/domain/awards/titleCatalog';
import { bandOf } from '@/domain/awards/titleBands';
import { TITLE_PLACES } from '@/domain/awards/titlePlaces';
import { backfillTitles, qualifiedTitles, settleTitles, storedTitles, titlesOf, titlesOnSave, titleTimeline } from '@/domain/awards/awardTitles';
import { createResultLog, pastResults } from '@/domain/awards/titleHistory';
import { titleCollection } from '@/domain/awards/titleCollection';
import { TITLES } from '@/domain/awards/titleCatalog';
import type { FinishedGame, Game, Rules } from '@/domain/game/types';
import type { ParticipantId } from '@/domain/game/ids';
import { toGameId, toParticipantId, toPlayerId, toTemplateId } from '@/domain/game/ids';
import { asRunning, finishGame, playedNewestFirst } from '@/domain/game/lifecycle';
import { aGame } from '@/test/aGame';
import { firstOf, required } from '@/test/required';

type Rounds = Record<string, number>[];

const game = (rounds: Rounds, rules: Partial<Rules> = {}, seats = ['a', 'b', 'c']): FinishedGame =>
  finishGame(aGame({ rounds, rules, guests: seats }), 'manual', 0);

/** What the seats of `g` did in the finished games of `history`. */
const pastIn = (g: Scored, history: readonly Game[]) => pastResults(g, playedNewestFirst(history));

/** Ids of the titles seat `id` qualifies for, in catalogue order. */
const earnedTitles = (g: Scored, id: ParticipantId, history: readonly Game[] = []): TitleId[] =>
  qualifiedTitles(titleTimeline(g, pastIn(g, history)), id).map((q) => q.def.id);

/** The titles seat `id` meets that suit its band: the ones its draw is made among, before the cap and the titles taken. */
function suitedTitles(g: FinishedGame, id: string, history: readonly Game[] = []): TitleId[] {
  const rows = rankingOf(g);
  const row = required(
    rows.find((r) => r.participant.id === id),
    id
  );
  const band = bandOf(row.rank, rows.length, Math.max(...rows.map((r) => r.rank)));
  return earnedTitles(g, row.participant.id, history).filter((title) => TITLE_PLACES[title].includes(band));
}

describe('earnedTitles', () => {
  it('has unique ids', () => {
    const ids = TITLES.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('crowns a miracle and a comeback from last place', () => {
    const rounds: Rounds = [{ b: 5, c: 3 }, { b: 1, c: 1 }, { b: 1, c: 1 }, { a: 20 }];
    expect(earnedTitles(game(rounds), toParticipantId('a'))).toEqual(expect.arrayContaining(['miracle', 'comeback', 'lastGasp']));
  });

  it('spots the unnoticed and the unsinkable from the second round', () => {
    const seats = ['a', 'b', 'c', 'd'];
    const rounds = Array.from({ length: 2 }, () => ({ a: 10, b: 5, c: 6, d: 1 }));
    expect(earnedTitles(game(rounds, {}, seats), toParticipantId('b'))).toEqual(expect.arrayContaining(['invisible', 'neverLast']));
    const oneRound = earnedTitles(game(rounds.slice(0, 1), {}, seats), toParticipantId('b'));
    expect(oneRound).not.toContain('invisible');
    expect(oneRound).not.toContain('neverLast');
  });

  it('hits the target exactly', () => {
    expect(earnedTitles(game([{ a: 50 }], { targetScore: 50 }), toParticipantId('a'))).toContain('bullseye');
  });

  it('sets a five-fold win apart from a merciless one', () => {
    const seats = ['a', 'b'];
    expect(earnedTitles(game([{ a: 50, b: 10 }], {}, seats), toParticipantId('a'))).toEqual(expect.arrayContaining(['otherDimension', 'merciless']));
    expect(earnedTitles(game([{ a: 40, b: 10 }], {}, seats), toParticipantId('a'))).not.toContain('otherDimension');
  });
});

describe('titles for the places gained over the game', () => {
  const ids = (g: Scored, seat: string) => earnedTitles(g, toParticipantId(seat));
  const behind = { a: 5, b: 3, c: 1 };

  it('leaves the final sprint to a seat that wins the last round and gains no place', () => {
    expect(ids(game([{ a: 9, b: 5, c: 1 }, { a: 1 }, { c: 2 }]), 'c')).not.toContain('lateSurge');
  });

  it('leaves the final sprint to a seat that gains a place without winning the last round', () => {
    expect(ids(game([behind, behind, { a: 6, c: 5 }]), 'c')).not.toContain('lateSurge');
  });
});

describe('the title of a win from a shared lead', () => {
  const ids = (g: Scored, seat: string) => earnedTitles(g, toParticipantId(seat));
  const level = { a: 5, b: 5, c: 1 };

  it('names the sole winner that shared first place before the last round', () => {
    const tied = game([level, { a: 3, b: 1, c: 1 }]);
    expect(ids(tied, 'a')).toContain('neckAndNeck');
    expect(suitedTitles(tied, 'a')).toContain('neckAndNeck');
    expect(ids(tied, 'b')).not.toContain('neckAndNeck');
  });

  it('leaves out a win from a lead held alone', () => {
    expect(
      ids(
        game([
          { a: 5, b: 4, c: 1 },
          { a: 3, b: 1, c: 1 },
        ]),
        'a'
      )
    ).not.toContain('neckAndNeck');
  });

  it('leaves out a seat that was not among the leaders', () => {
    expect(ids(game([level, { c: 20 }]), 'c')).not.toContain('neckAndNeck');
  });

  it('leaves a one-round game out, there being no round before the last', () => {
    expect(ids(game([{ a: 5, b: 1, c: 1 }]), 'a')).not.toContain('neckAndNeck');
  });
});

describe('titles across games', () => {
  const seats = (...ids: string[]) => ids.map((id, color) => ({ id: toParticipantId(id), playerId: toPlayerId(`p${id}`), color }));
  let ended = 0;
  // Each test numbers its games from one, whatever ran before it.
  beforeEach(() => {
    ended = 0;
  });
  /** A finished game of the saved game `name` where `winner` beats the others by one round. */
  function played(winner: string, name = 'Test'): FinishedGame {
    ended += 1;
    return {
      ...game([{ [winner]: 10 }]),
      id: toGameId(`g${ended}`),
      templateId: toTemplateId('saved'),
      name,
      participants: seats('a', 'b', 'c'),
      endedAt: ended,
    };
  }

  it('counts real podiums in a row, with four at the table or more', () => {
    const four = (winner: string): Game => ({ ...played(winner), participants: seats('a', 'b', 'c', 'd') });
    const history = [four('a'), four('a'), four('a'), four('a')];
    expect(earnedTitles(four('b'), toParticipantId('c'), history)).toContain('podiumRegular');
    expect(earnedTitles(four('b'), toParticipantId('c'), history.slice(1))).not.toContain('podiumRegular');
    expect(earnedTitles(four('b'), toParticipantId('c'), [played('a'), played('a'), played('a'), played('a')])).not.toContain('podiumRegular');
  });

  describe('a game of the catalogue', () => {
    /** A finished game of the catalogue entry `belote`, under `name`, where `winner` beats the others. */
    const belote = (winner: string, name: string): FinishedGame => ({ ...played(winner, name), catalogId: 'belote' });

    it('is no debut when played before under another name', () => {
      const history = [belote('a', 'Belote')];

      expect(earnedTitles(belote('a', 'Belote du jeudi'), toParticipantId('b'), history)).not.toContain('debut');
    });
  });

  describe('the title of a personal best', () => {
    const lowest: Partial<Rules> = { winCondition: 'lowest' };
    /** A finished game of the saved game `name` where seat a totals `total`, the other two seats staying on zero. */
    function totalling(total: number, name = 'Test', rules: Partial<Rules> = {}): FinishedGame {
      ended += 1;
      return {
        ...game([{ a: total }], rules),
        id: toGameId(`g${ended}`),
        templateId: toTemplateId('saved'),
        name,
        participants: seats('a', 'b', 'c'),
        endedAt: ended,
      };
    }
    const a = toParticipantId('a');

    it('reads a lower total as better where the lowest wins', () => {
      const history = [totalling(30, 'Test', lowest)];
      expect(earnedTitles(totalling(20, 'Test', lowest), a, history)).toContain('personalBest');
      expect(earnedTitles(totalling(40, 'Test', lowest), a, history)).not.toContain('personalBest');
    });
  });

  describe('the title of three steps to a win', () => {
    const byPlace = { 1: { a: 3, b: 2, c: 1 }, 2: { a: 2, b: 3, c: 1 }, 3: { a: 1, b: 2, c: 3 } } as const;
    /** A finished game of `name` where seat a ends in `place` of three. */
    function placed(place: 1 | 2 | 3, name = 'Test'): FinishedGame {
      ended += 1;
      return { ...game([byPlace[place]]), id: toGameId(`g${ended}`), name, participants: seats('a', 'b', 'c'), endedAt: ended };
    }
    const a = toParticipantId('a');

    it('names a win after a third place, then a second, whatever the games', () => {
      const history = [placed(3, 'Uno'), placed(2, 'Tarot')];
      const now = placed(1);
      expect(earnedTitles(now, a, history)).toContain('stairs');
      expect(suitedTitles(now, 'a', history)).toContain('stairs');
    });
  });

  it('gives the members of a team the total of the team', () => {
    const scoresOfTeam: Record<string, number> = { t: 40, s: 5 };
    const team: FinishedGame = {
      ...played('a'),
      participants: [
        { id: toParticipantId('t'), color: 0, members: [{ playerId: toPlayerId('pa') }, { playerId: toPlayerId('pb') }] },
        { id: toParticipantId('s'), playerId: toPlayerId('ps'), color: 1 },
      ],
      rounds: [{ index: 1, scores: scoresOfTeam }],
    };
    const now = played('a');
    const [result] = firstOf(required(pastIn(now, [team]).get(toParticipantId('b')), 'results of seat b'), 1, 'results');
    expect(result).toMatchObject({ total: 40, hasWon: true });
  });
});

describe('the titles of a game that keeps none', () => {
  const unsettled: FinishedGame = game([{ a: 3, b: 1 }], {}, ['a', 'b']);

  it('are worked out by titlesOf as settling would give them', () => {
    const settled = storedTitles({ ...unsettled, titles: settleTitles(unsettled, []) });

    expect(titlesOf(unsettled, [])).toEqual(settled);
    expect(settled).not.toEqual([]);
  });

  it('are none for titlesOf when the game has no round', () => {
    expect(titlesOf({ ...unsettled, rounds: [] }, [])).toEqual([]);
  });
});

describe('titlesOnSave', () => {
  const finished: FinishedGame = { ...game([{ a: 3, b: 1 }], {}, ['a', 'b']), id: toGameId('g1') };
  const kept = { a: { id: 'miracle' as TitleId }, b: { id: 'comeback' as TitleId } };

  it('keeps them when the same rounds come back with their keys in another order', () => {
    const reordered = { ...finished, rounds: [{ scores: { b: 1, a: 3 }, index: 1 }] };
    expect(titlesOnSave(reordered, { ...finished, titles: kept }, [])).toBe(kept);
  });
});

describe('backfillTitles', () => {
  const finished = (id: string, endedAt: number): FinishedGame => ({ ...game([{ a: 3, b: 1 }], {}, ['a', 'b']), id: toGameId(id), endedAt });

  it('settles finished games without titles, oldest first, and leaves the others', () => {
    const settled = [
      ...backfillTitles([finished('late', 9), { ...finished('kept', 5), titles: {} }, finished('early', 1), asRunning(finished('live', 3))]),
    ];
    expect(settled.map((g) => g.id)).toEqual(['early', 'late']);
    expect(settled.map((g) => Object.keys(g.titles ?? {}).length)).toEqual([2, 2]);
  });

  it('leaves a game ending at the same time out of the past, as settling on save does', () => {
    const seats = (g: FinishedGame): FinishedGame => ({
      ...g,
      participants: [
        { id: toParticipantId('a'), playerId: toPlayerId('p1'), color: 0 },
        { id: toParticipantId('b'), playerId: toPlayerId('p2'), color: 1 },
      ],
    });
    const games = [seats(finished('early', 1)), seats(finished('tieA', 5)), seats(finished('tieB', 5))];

    const settled = [...backfillTitles(games)];

    expect(settled.map((g) => g.titles)).toEqual(settled.map((g) => settleTitles(g, settled)));
  });
});

describe('createResultLog', () => {
  const registered = (id: string, endedAt: number): FinishedGame => ({
    ...game([{ a: 3, b: 1 }], {}, ['a', 'b']),
    id: toGameId(id),
    endedAt,
    participants: [
      { id: toParticipantId('a'), playerId: toPlayerId('p1'), color: 0 },
      { id: toParticipantId('b'), playerId: toPlayerId('p2'), color: 1 },
    ],
  });

  it('has no past when every recorded game ended at the same time or later', () => {
    const log = createResultLog();
    log.record(registered('first', 5));

    expect(log.pastOf(registered('second', 5)).get(toParticipantId('a'))).toEqual([]);
  });
});

describe('titleCollection', () => {
  const finished = (id: string, titles: Record<string, TitleId>): FinishedGame => ({
    ...game([{ a: 1 }]),
    id: toGameId(id),
    participants: [
      { id: toParticipantId('a'), playerId: toPlayerId('pa'), color: 0 },
      { id: toParticipantId('b'), playerId: toPlayerId('pb'), color: 1 },
    ],
    titles: Object.fromEntries(Object.entries(titles).map(([seat, title]) => [seat, { id: title }])),
  });

  it('counts each title once per game, rarest first', () => {
    const games = [
      finished('g1', { a: 'closer', b: 'silver' }),
      finished('g2', { a: 'closer', b: 'silver' }),
      finished('g3', { a: 'miracle', b: 'silver' }),
      { ...finished('g4', { a: 'perfectGame', b: 'silver' }), status: 'running' as const },
    ];
    expect(titleCollection(games, toPlayerId('pa'))).toEqual([
      { id: 'miracle', rarity: 'legendary', count: 1 },
      { id: 'closer', rarity: 'common', count: 2 },
    ]);
    expect(titleCollection(games, toPlayerId('nobody'))).toEqual([]);
  });

  it('puts the most earned first among titles of the same grade', () => {
    const games = [
      finished('g1', { a: 'closer' }),
      finished('g2', { a: 'silver' }),
      finished('g3', { a: 'silver' }),
      finished('g4', { a: 'silver' }),
    ];

    expect(titleCollection(games, toPlayerId('pa'))).toEqual([
      { id: 'silver', rarity: 'common', count: 3 },
      { id: 'closer', rarity: 'common', count: 1 },
    ]);
  });
});
