import { beforeEach, describe, expect, it } from '@jest/globals';
import { seededRandom } from '@/lib/random';
import { QUICK_RULES, rankingOf } from '@/domain/game/scoring';
import type { Scored, TitleId } from '@/domain/awards/titleCatalog';
import { bandOf } from '@/domain/awards/titleBands';
import { TITLE_PLACES } from '@/domain/awards/titlePlaces';
import {
  awardTitles,
  backfillTitles,
  qualifiedTitles,
  settleTitles,
  storedTitles,
  titlesOf,
  titlesOnSave,
  titleTimeline,
  withBackfilledTitles,
} from '@/domain/awards/awardTitles';
import { createResultLog, pastResults } from '@/domain/awards/titleHistory';
import { titleCollection } from '@/domain/awards/titleCollection';
import { RARITIES, TITLES } from '@/domain/awards/titleCatalog';
import type { EarnedTitle, FinishedGame, Game, Rules } from '@/domain/game/types';
import type { ParticipantId } from '@/domain/game/ids';
import { toGameId, toParticipantId, toPlayerId, toTemplateId } from '@/domain/game/ids';
import { asRunning, finishGame, isFinished, playedNewestFirst } from '@/domain/game/lifecycle';
import { aGame } from '@/test/aGame';
import { aMolkkyGame, aSavedMolkkyGame, molkkyThrow } from '@/test/molkkyGame';
import { firstOf, required } from '@/test/required';

type Rounds = Record<string, number>[];

/** The titles that claim a gap or a tie of the final totals, the best score of the last round, or a rise, a fall or a count of changes in the standing by totals. */
const TITLES_ON_THE_STANDING: readonly TitleId[] = [
  'photoFinish',
  'heartbreak',
  'twins',
  'miracle',
  'lastGasp',
  'lateSurge',
  'closer',
  'sleeper',
  'neckAndNeck',
  'comeback',
  'climber',
  'slide',
  'fadeOut',
  'bigDive',
  'bigJump',
  'rollerCoaster',
  'nailBiter',
];

const game = (rounds: Rounds, rules: Partial<Rules> = {}, seats = ['a', 'b', 'c']): FinishedGame =>
  finishGame(aGame({ rounds, rules, guests: seats }), 'manual', 0);

/** What the seats of `g` did in the finished games of `history`. */
const pastIn = (g: Scored, history: readonly Game[]) => pastResults(g, playedNewestFirst(history));

/** Ids of the titles seat `id` qualifies for, in catalogue order. */
const earnedTitles = (g: Scored, id: ParticipantId, history: readonly Game[] = []): TitleId[] =>
  qualifiedTitles(titleTimeline(g, pastIn(g, history)), id).map((q) => q.def.id);

/** The figure the text of title `title` quotes for seat `id`, undefined when it does not qualify. */
const foundValue = (g: Scored, id: string, title: TitleId, history: readonly Game[] = []): number | undefined =>
  qualifiedTitles(titleTimeline(g, pastIn(g, history)), toParticipantId(id)).find((q) => q.def.id === title)?.value;

/** The titles the seats earn, drawn with the game's own seed, against `history`. */
const gameTitles = (g: Scored, history: readonly Game[] = []) => awardTitles(g, seededRandom(g.id), pastIn(g, history));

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

/** What `check` finds in 150 generated games of five seats, each with its own id and so its own draw. */
function sweep<T>(check: (g: FinishedGame) => T[]): T[] {
  const seats = ['a', 'b', 'c', 'd', 'e'];
  return Array.from({ length: 150 }, (_, n) => {
    const rounds = Array.from({ length: 2 + (n % 7) }, (_, r) =>
      Object.fromEntries(seats.map((id, i) => [id, ((n + 1) * (i + 3) + r * (i + 7)) % 13]))
    );
    return check({ ...game(rounds, {}, seats), id: toGameId(`g${n}`) });
  }).flat();
}

/** The titles of seats below the winner that outrank the lowest title the winners got. */
function aboveTheWinner(g: FinishedGame): string[] {
  const ranks = new Map(rankingOf(g).map((row) => [row.participant.id, row.rank]));
  const titles = gameTitles(g).map((t) => ({ ...t, rank: required(ranks.get(t.participantId), 'a rank'), grade: RARITIES.indexOf(t.rarity) }));
  const winnerGrade = Math.min(...titles.filter((t) => t.rank === 1).map((t) => t.grade));
  return titles.filter((t) => t.rank > 1 && t.grade > winnerGrade).map((t) => t.id);
}

describe('gameTitles', () => {
  it('gives nothing before the first round', () => {
    expect(gameTitles(game([]))).toEqual([]);
  });

  it('gives nothing to a seat that played alone', () => {
    const solo = game([{ a: 5 }, { a: 8 }, { a: 3 }], {}, ['a']);

    expect(gameTitles(solo)).toEqual([]);
    expect(titlesOf(solo, [])).toEqual([]);
    expect(titlesOnSave(solo, undefined, [])).toEqual({});
  });

  it('gives a seat a title it meets', () => {
    const rounds = Array.from({ length: 5 }, () => ({ a: 10, b: 1, c: 5 }));
    const g = game(rounds);
    for (const title of gameTitles(g)) expect(suitedTitles(g, title.participantId)).toContain(title.id);
  });

  it('gives the same titles for the same game', () => {
    const rounds = [
      { a: 3, b: 1, c: 2 },
      { a: 1, b: 4, c: 2 },
    ];
    expect(gameTitles(game(rounds))).toEqual(gameTitles(game(rounds)));
  });

  it('draws differently for another game', () => {
    const rounds = Array.from({ length: 5 }, (_, r) => Object.fromEntries(['a', 'b', 'c', 'd', 'e', 'f'].map((id, i) => [id, (r * 3 + i * 5) % 7])));
    const draws = Array.from({ length: 20 }, (_, n) =>
      JSON.stringify(gameTitles({ ...game(rounds, {}, ['a', 'b', 'c', 'd', 'e', 'f']), id: toGameId(`g${n}`) }))
    );
    expect(new Set(draws).size).toBeGreaterThan(1);
  });

  it('only gives titles that suit the band of the seat', () => {
    const wrong = sweep((g) => gameTitles(g).filter((t) => !suitedTitles(g, t.participantId).some((id) => id === t.id)));
    expect(wrong).toEqual([]);
  });

  it('gives the same title twice in a game only to seats tied on a rank', () => {
    const shared = sweep((g) => {
      const ranks = new Map(rankingOf(g).map((row) => [row.participant.id, row.rank]));
      const titles = gameTitles(g);
      return titles
        .filter((t) => titles.some((u) => u !== t && u.id === t.id && ranks.get(u.participantId) !== ranks.get(t.participantId)))
        .map((t) => t.id);
    });
    expect(shared).toEqual([]);
  });

  it('gives every winner of a shared win a title, sharing one when fewer suit them than they are', () => {
    const shared = game([{ a: 10, b: 10, c: 4, d: 10 }], {}, ['a', 'b', 'c', 'd']);
    expect(suitedTitles(shared, 'd')).toEqual(['guestStar', 'sharedCrown']);
    const winners = gameTitles(shared).filter((t) => t.participantId !== 'c');
    expect(winners.map((t) => t.participantId)).toEqual(['a', 'b', 'd']);
    expect(new Set(winners.map((t) => t.id)).size).toBe(2);
  });

  it('crowns the last Mölkky player in alone, the players put out sharing the place behind it', () => {
    const miss = molkkyThrow;
    const g = finishGame(aMolkkyGame([miss('a'), miss('b'), miss('c'), miss('a'), miss('b'), miss('c'), miss('a'), miss('b')]), 'lastStanding', 0);
    const crowned = gameTitles(g).filter((t) => TITLE_PLACES[t.id].every((band) => band === 'winner'));

    expect(crowned.map((t) => t.participantId)).toEqual(['c']);
    expect(suitedTitles(g, 'c')).toContain('champion');
    expect(suitedTitles(g, 'a')).not.toContain('sharedCrown');
  });

  it('calls a Mölkky game won by the last player in no perfect tie, although every total is level', () => {
    const miss = molkkyThrow;
    const g = finishGame(aMolkkyGame([miss('a'), miss('b'), miss('c'), miss('a'), miss('b'), miss('c'), miss('a'), miss('b')]), 'lastStanding', 0);

    expect(earnedTitles(g, toParticipantId('c'))).not.toContain('perfectTie');
  });

  describe('a Mölkky game won by the last player in', () => {
    const miss = molkkyThrow;
    const hit = molkkyThrow;
    const seatsOf = (g: FinishedGame): ParticipantId[] => g.participants.map((p) => p.id);
    const read = (g: FinishedGame): TitleId[] =>
      seatsOf(g).flatMap((id) => earnedTitles(g, id).filter((title) => TITLES_ON_THE_STANDING.includes(title)));
    const lastStanding = (g: Readonly<Game>): FinishedGame => finishGame(g, 'lastStanding', 0);

    it('reads no gap, tie or change of the standing when every total ends at 0', () => {
      const pair = lastStanding(aMolkkyGame([miss('a'), miss('b'), miss('a'), miss('b'), miss('a')], ['a', 'b']));
      const table = lastStanding(aMolkkyGame([miss('a'), miss('b'), miss('c'), miss('a'), miss('b'), miss('c'), miss('a'), miss('b')]));
      // Seat a scores 8, then three misses put it out and back to 0: b, at 0, is last before the end and first after it.
      const reset = lastStanding(aMolkkyGame([hit('a', 8), miss('b'), miss('a'), miss('a'), miss('a')], ['a', 'b']));

      expect([read(pair), read(table), read(reset)]).toEqual([[], [], []]);
    });

    it('reads none either when the survivor holds points, the player out being reset to 0 by its third miss', () => {
      const ahead = lastStanding(aMolkkyGame([hit('a', 8), hit('b', 5), miss('a'), miss('a'), miss('a')], ['a', 'b']));
      const byOne = lastStanding(aMolkkyGame([hit('a', 8), hit('b', 1), miss('a'), miss('a'), miss('a')], ['a', 'b']));

      expect(rankingOf(ahead).map((row) => [row.participant.id, row.total, row.rank])).toEqual([
        ['b', 5, 1],
        ['a', 0, 2],
      ]);
      expect([read(ahead), read(byOne)]).toEqual([[], []]);
    });

    it('gives the survivor no last round won, the reset of the last player out being that round’s score', () => {
      const pair = lastStanding(aMolkkyGame([hit('a', 8), hit('b', 5), miss('a'), miss('b'), miss('a'), miss('b'), miss('a')], ['a', 'b']));

      expect(earnedTitles(pair, toParticipantId('b'))).not.toContain('closer');
    });

    it('reads none at a table of three, where the players out tie at 0', () => {
      const throws = [hit('a', 8), hit('b', 5), miss('c'), miss('c'), miss('c'), miss('a'), miss('a'), miss('a')];

      expect(read(lastStanding(aMolkkyGame(throws)))).toEqual([]);
    });

    it('reads none over a game saved with points held by the players put out', () => {
      const saved = lastStanding(aSavedMolkkyGame([miss('a'), miss('a'), miss('a'), hit('a', 7)], [{}, {}, {}, { a: 7 }], ['a', 'b']));

      expect(read(saved)).toEqual([]);
    });

    it('keeps them in a game won at the target, where the totals place the seats', () => {
      // Seat a reaches 50 at the last throw, one point ahead of seat b.
      const throws = [
        hit('a', 12),
        hit('b', 12),
        hit('a', 12),
        hit('b', 12),
        hit('a', 12),
        hit('b', 12),
        hit('a', 12),
        hit('b', 12),
        hit('b', 1),
        hit('a', 2),
      ];
      const g = finishGame(aMolkkyGame(throws, ['a', 'b']), 'target', 0);

      expect(earnedTitles(g, toParticipantId('a'))).toContain('photoFinish');
      expect(earnedTitles(g, toParticipantId('b'))).toContain('heartbreak');
    });

    it('keeps them in a game ended by hand, which names no winner', () => {
      const g = finishGame(aMolkkyGame([molkkyThrow('a', 5), molkkyThrow('b', 4)], ['a', 'b']), 'manual', 0);

      expect(earnedTitles(g, toParticipantId('a'))).toContain('photoFinish');
      expect(earnedTitles(g, toParticipantId('b'))).toContain('heartbreak');
    });
  });

  it('keeps the titles that read a gap of totals in a game whose places the totals give', () => {
    const g = game([{ a: 10, b: 9, c: 1 }]);

    expect(earnedTitles(g, toParticipantId('a'))).toContain('photoFinish');
    expect(earnedTitles(g, toParticipantId('b'))).toContain('heartbreak');
  });

  it('gives a perfect tie to every seat of a table whose totals are all level, and to none otherwise', () => {
    const results = [0, 1, 2].flatMap((a) => [0, 1, 2].flatMap((b) => [0, 1, 2].map((c) => ({ a, b, c }))));

    for (const scores of results) {
      const g = game([scores, { a: 0, b: 0, c: 0 }]);
      const isLevel = scores.a === scores.b && scores.b === scores.c;

      expect(['a', 'b', 'c'].map((id) => earnedTitles(g, toParticipantId(id)).includes('perfectTie'))).toEqual(
        isLevel ? [true, true, true] : [false, false, false]
      );
    }
  });

  it('never gives the seats below a legendary win a grade above the winner’s', () => {
    const rounds = Array.from({ length: 5 }, () => ({ a: 10, b: 1, c: 5 }));
    expect(aboveTheWinner(game(rounds))).toEqual([]);
  });

  it('keeps every grade below the winner’s over many games', () => {
    expect(sweep(aboveTheWinner)).toEqual([]);
  });
});

describe('earnedTitles', () => {
  it('has unique ids', () => {
    const ids = TITLES.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('crowns a miracle and a comeback from last place', () => {
    const rounds: Rounds = [{ b: 5, c: 3 }, { b: 1, c: 1 }, { b: 1, c: 1 }, { a: 20 }];
    expect(earnedTitles(game(rounds), toParticipantId('a'))).toEqual(expect.arrayContaining(['miracle', 'comeback', 'lastGasp']));
  });

  it('spots a leader from first to last and the one who trailed throughout', () => {
    const rounds = Array.from({ length: 3 }, () => ({ a: 3, b: 2, c: 1 }));
    expect(earnedTitles(game(rounds), toParticipantId('a'))).toContain('wireToWire');
    expect(earnedTitles(game(rounds), toParticipantId('c'))).toContain('redLantern');
  });

  it('tells a photo finish from the heartbreak of the runner-up', () => {
    const rounds: Rounds = [{ a: 5, b: 4 }];
    expect(earnedTitles(game(rounds, {}, ['a', 'b']), toParticipantId('a'))).toContain('photoFinish');
    expect(earnedTitles(game(rounds, {}, ['a', 'b']), toParticipantId('b'))).toContain('heartbreak');
  });

  it('measures a crushing win the other way round when the lowest wins', () => {
    const rounds: Rounds = [{ a: 2, b: 7 }];
    expect(earnedTitles(game(rounds, { winCondition: 'lowest' }, ['a', 'b']), toParticipantId('a'))).toEqual(
      expect.arrayContaining(['merciless', 'crushing'])
    );
  });

  it('counts streaks and places changed', () => {
    const steady = { b: 1, c: 1 };
    const swing = [5, -10, 10, -10, 10].map((a) => ({ ...steady, a }));
    expect(earnedTitles(game(swing), toParticipantId('a'))).toContain('rollerCoaster');
    expect(earnedTitles(game(Array.from({ length: 3 }, () => ({ a: 1 }))), toParticipantId('a'))).toContain('hotStreak');
  });

  it('spots the player nobody noticed', () => {
    const rounds = Array.from({ length: 4 }, (_, i) => ({ a: 10, b: 5, c: i === 0 ? 0 : 6, d: 1 }));
    expect(earnedTitles(game(rounds, {}, ['a', 'b', 'c', 'd']), toParticipantId('b'))).toContain('invisible');
    expect(earnedTitles(game(rounds, {}, ['a', 'b', 'c', 'd']), toParticipantId('a'))).not.toContain('invisible');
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

  it('only marks negative totals when points are good', () => {
    expect(earnedTitles(game([{ a: -3 }]), toParticipantId('a'))).toContain('inTheRed');
    expect(earnedTitles(game([{ a: -3 }], { winCondition: 'lowest' }), toParticipantId('a'))).not.toContain('inTheRed');
  });
});

describe('the title of the fourth of a large table', () => {
  const ids = (g: Scored, seat: string) => earnedTitles(g, toParticipantId(seat));
  const table = (...totals: number[]) => {
    const seats = totals.map((_, i) => `s${i}`);
    return game([Object.fromEntries(totals.map((total, i) => [`s${i}`, total]))], {}, seats);
  };

  it('names the fourth of five or more, however far from the third, and no other seat', () => {
    const six = table(9, 8, 7, 3, 2, 1);
    expect(suitedTitles(six, 's3')).toContain('chocolateMedal');
    expect(ids(six, 's2')).not.toContain('chocolateMedal');
    expect(ids(six, 's4')).not.toContain('chocolateMedal');
  });

  it('suits the fourth of five, who is in the bottom band', () => {
    expect(suitedTitles(table(9, 7, 5, 3, 1), 's3')).toContain('chocolateMedal');
  });

  it('leaves out the fourth of four, who is the last', () => {
    expect(ids(table(9, 7, 5, 1), 's3')).not.toContain('chocolateMedal');
  });

  it('names every seat tied for fourth, even when they share the last place', () => {
    const tied = table(9, 8, 7, 3, 3, 1);
    expect(ids(tied, 's3')).toContain('chocolateMedal');
    expect(ids(tied, 's4')).toContain('chocolateMedal');
    expect(suitedTitles(table(9, 8, 7, 3, 3, 3), 's5')).toContain('chocolateMedal');
  });
});

describe('the title of the last', () => {
  const ids = (totals: readonly number[], seat: string) => {
    const seats = totals.map((_, i) => `s${i}`);
    return earnedTitles(game([Object.fromEntries(totals.map((total, i) => [`s${i}`, total]))], {}, seats), toParticipantId(seat));
  };

  it('names the sole last of a table of four or more', () => {
    expect(ids([9, 7, 5, 1], 's3')).toContain('woodenSpoon');
    expect(ids([9, 7, 5, 4, 3, 1], 's5')).toContain('woodenSpoon');
  });

  it('leaves it out at a table of two or three, where the last is nearly every other seat', () => {
    expect(ids([9, 1], 's1')).not.toContain('woodenSpoon');
    expect(ids([9, 5, 1], 's2')).not.toContain('woodenSpoon');
  });
});

describe('titles for the places gained over the game', () => {
  const ids = (g: Scored, seat: string) => earnedTitles(g, toParticipantId(seat));
  const behind = { a: 5, b: 3, c: 1 };

  it('names a seat that finishes better ranked than at half-game, the winner included', () => {
    // c is third at half-game (2 against 10 and 6), then wins.
    const win = game([behind, behind, { c: 9 }, { c: 9 }]);
    expect(ids(win, 'c')).toContain('climber');
    expect(suitedTitles(win, 'c')).toContain('climber');
    expect(ids(win, 'b')).not.toContain('climber');
    expect(ids(win, 'a')).not.toContain('climber');
    const second = game([behind, behind, { c: 4 }, { c: 1 }]);
    expect(ids(second, 'c')).toContain('climber');
    expect(suitedTitles(second, 'c')).toContain('climber');
  });

  it('leaves the climber alone in a one-round game', () => {
    expect(ids(game([behind]), 'c')).not.toContain('climber');
  });

  it('names a seat that wins the last round and gains a place on it', () => {
    const late = game([behind, behind, { c: 5 }]);
    expect(ids(late, 'c')).toContain('lateSurge');
    expect(suitedTitles(late, 'c')).toContain('lateSurge');
    expect(ids(late, 'b')).not.toContain('lateSurge');
    expect(suitedTitles(game([behind, behind, { c: 12 }]), 'c')).toContain('lateSurge');
  });

  it('leaves the final sprint to a seat that wins the last round and gains no place', () => {
    expect(ids(game([{ a: 9, b: 5, c: 1 }, { a: 1 }, { c: 2 }]), 'c')).not.toContain('lateSurge');
  });

  it('leaves the final sprint to a seat that gains a place without winning the last round', () => {
    expect(ids(game([behind, behind, { a: 6, c: 5 }]), 'c')).not.toContain('lateSurge');
  });

  it('leaves the final sprint out of a game shorter than three rounds', () => {
    expect(ids(game([behind, { c: 5 }]), 'c')).not.toContain('lateSurge');
  });
});

describe('the title of the seat that scores nothing alone', () => {
  const ids = (g: Scored, seat: string) => earnedTitles(g, toParticipantId(seat));

  it('counts the rounds where only this seat scores nothing, and quotes them', () => {
    const g = game([
      { a: 3, b: 4, c: 5 },
      { a: 0, b: 2, c: 2 },
      { a: 1, b: 1, c: 1 },
      { a: 0, b: 3, c: 1 },
    ]);
    expect(ids(g, 'a')).toContain('blank');
    expect(foundValue(g, 'a', 'blank')).toBe(2);
    expect(ids(g, 'b')).not.toContain('blank');
  });

  it('does not count a round where every seat but the winner scores nothing', () => {
    const handsWon = game([{ a: 10 }, { b: 5 }, { c: 7 }, { a: 2 }]);
    for (const seat of ['a', 'b', 'c']) expect(ids(handsWon, seat)).not.toContain('blank');
  });

  it('does not count a round where several seats score nothing', () => {
    expect(
      ids(
        game([
          { a: 0, b: 0, c: 4 },
          { a: 0, b: 0, c: 4 },
        ]),
        'a'
      )
    ).not.toContain('blank');
  });

  it('leaves out a game where the lowest wins, a zero being good there', () => {
    expect(
      ids(
        game(
          [
            { a: 0, b: 2, c: 2 },
            { a: 0, b: 3, c: 1 },
          ],
          { winCondition: 'lowest' }
        ),
        'a'
      )
    ).not.toContain('blank');
  });
});

describe('the title of a big jump up the table', () => {
  const ids = (g: Scored, seat: string) => earnedTitles(g, toParticipantId(seat));
  const four = { a: 10, b: 8, c: 6, d: 0 };

  it('names the seat that gains three places or more in one round, with the places gained', () => {
    const jump = game([four, { d: 20 }], {}, ['a', 'b', 'c', 'd']);
    expect(ids(jump, 'd')).toContain('bigJump');
    expect(foundValue(jump, 'd', 'bigJump')).toBe(3);
    expect(ids(jump, 'a')).not.toContain('bigJump');
  });

  it('leaves two places gained to other titles', () => {
    expect(ids(game([four, { d: 9 }], {}, ['a', 'b', 'c', 'd']), 'd')).not.toContain('bigJump');
  });

  it('counts places gained in a single round, not over the game', () => {
    const slow = game([four, { d: 3 }, { d: 3 }, { d: 3 }], {}, ['a', 'b', 'c', 'd']);
    expect(ids(slow, 'd')).not.toContain('bigJump');
  });

  it('suits a seat that ends on the podium as well as the winner', () => {
    const five = game([{ a: 10, b: 8, c: 6, d: 4, e: 0 }, { e: 9 }], {}, ['a', 'b', 'c', 'd', 'e']);
    expect(suitedTitles(five, 'e')).toContain('bigJump');
    expect(suitedTitles(game([four, { d: 20 }], {}, ['a', 'b', 'c', 'd']), 'd')).toContain('bigJump');
  });

  it('leaves a one-round game without a jump', () => {
    expect(ids(game([four], {}, ['a', 'b', 'c', 'd']), 'd')).not.toContain('bigJump');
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

  it('leaves out a shared win', () => {
    const shared = game([level, { a: 1, b: 1, c: 1 }]);
    expect(ids(shared, 'a')).not.toContain('neckAndNeck');
    expect(ids(shared, 'b')).not.toContain('neckAndNeck');
  });

  it('leaves out a seat that was not among the leaders', () => {
    expect(ids(game([level, { c: 20 }]), 'c')).not.toContain('neckAndNeck');
  });

  it('leaves a one-round game out, there being no round before the last', () => {
    expect(ids(game([{ a: 5, b: 1, c: 1 }]), 'a')).not.toContain('neckAndNeck');
  });
});

describe('the title of the seat that stays second', () => {
  const ids = (g: Scored, seat: string) => earnedTitles(g, toParticipantId(seat));
  const steady = { a: 3, b: 2, c: 1 };

  it('names the seat that is second after every round of at least three', () => {
    const second = game([steady, steady, steady]);
    expect(ids(second, 'b')).toContain('rightHand');
    expect(ids(second, 'a')).not.toContain('rightHand');
    expect(ids(second, 'c')).not.toContain('rightHand');
  });

  it('needs three rounds', () => {
    expect(ids(game([steady, steady]), 'b')).not.toContain('rightHand');
  });

  it('leaves out a seat that led, or fell lower, once', () => {
    expect(ids(game([steady, { a: 1, b: 3, c: 0 }, steady]), 'b')).not.toContain('rightHand');
    expect(ids(game([steady, { a: 0, b: 0, c: 9 }, steady]), 'b')).not.toContain('rightHand');
  });

  it('suits the second place at a table of two, where it is the last, and of three, where it is the podium', () => {
    expect(suitedTitles(game([steady, steady, steady], {}, ['a', 'b']), 'b')).toContain('rightHand');
    expect(suitedTitles(game([steady, steady, steady]), 'b')).toContain('rightHand');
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

  it('reads no result from a game finished before its first round', () => {
    const empty: FinishedGame = { ...played('a'), rounds: [] };

    expect(pastIn(played('b'), [empty]).get(toParticipantId('a'))).toEqual([]);
  });

  it('counts a run of wins, in any game and in the same game', () => {
    const history = [played('a'), played('a'), played('a'), played('a')];
    const now = played('a');
    expect(earnedTitles(now, toParticipantId('a'), history)).toEqual(expect.arrayContaining(['dynasty', 'winningRun', 'backToBack']));
    expect(earnedTitles(now, toParticipantId('b'), history)).toContain('blackCat');
  });

  it('spots revenge, a first win and a first time at a game', () => {
    const history = [played('a', 'Uno'), played('a'), played('a'), played('a'), played('a'), played('b')];
    const now = played('c', 'Uno');
    expect(earnedTitles(now, toParticipantId('c'), history)).toEqual(expect.arrayContaining(['revenge', 'finallyWon', 'underdog']));
    expect(earnedTitles(now, toParticipantId('b'), history)).not.toContain('debut');
    expect(earnedTitles(played('a', 'Tarot'), toParticipantId('a'), history)).toContain('debut');
  });

  it('pops the champagne for a first win after three losses', () => {
    const history = [played('a'), played('a'), played('a')];
    expect(earnedTitles(played('b'), toParticipantId('b'), history)).toContain('champagne');
    const found = qualifiedTitles(titleTimeline(played('b'), pastIn(played('b'), history)), toParticipantId('b'));
    expect(found.find((q) => q.def.id === 'champagne')?.value).toBe(3);
    expect(earnedTitles(played('b'), toParticipantId('b'), history.slice(1))).not.toContain('champagne');
  });

  it('counts real podiums in a row, with four at the table or more', () => {
    const four = (winner: string): Game => ({ ...played(winner), participants: seats('a', 'b', 'c', 'd') });
    const history = [four('a'), four('a'), four('a'), four('a')];
    expect(earnedTitles(four('b'), toParticipantId('c'), history)).toContain('podiumRegular');
    expect(earnedTitles(four('b'), toParticipantId('c'), history.slice(1))).not.toContain('podiumRegular');
    expect(earnedTitles(four('b'), toParticipantId('c'), [played('a'), played('a'), played('a'), played('a')])).not.toContain('podiumRegular');
  });

  it('ignores games finished later and guests', () => {
    const now = played('a');
    expect(earnedTitles(now, toParticipantId('a'), [played('a'), played('a')])).not.toContain('winningRun');
    expect(earnedTitles(game([{ a: 1 }]), toParticipantId('a'), [now])).not.toContain('debut');
  });

  describe('a game of the catalogue', () => {
    /** A finished game of the catalogue entry `belote`, under `name`, where `winner` beats the others. */
    const belote = (winner: string, name: string): FinishedGame => ({ ...played(winner, name), catalogId: 'belote' });

    it('is no debut when played before under another name', () => {
      const history = [belote('a', 'Belote')];

      expect(earnedTitles(belote('a', 'Belote du jeudi'), toParticipantId('b'), history)).not.toContain('debut');
    });

    it('counts a dynasty across its names', () => {
      const history = [belote('a', 'Belote'), belote('a', 'Belote'), belote('a', 'Belote'), belote('a', 'Belote')];

      expect(earnedTitles(belote('a', 'Belote du jeudi'), toParticipantId('a'), history)).toContain('dynasty');
    });

    it('gives revenge for a loss under another name', () => {
      const history = [belote('a', 'Belote')];

      expect(earnedTitles(belote('c', 'Belote du jeudi'), toParticipantId('c'), history)).toContain('revenge');
    });

    it('stays apart from a game without a catalogue entry named like its id', () => {
      const history = [belote('a', 'belote')];

      expect(earnedTitles(played('a', 'belote'), toParticipantId('b'), history)).toContain('debut');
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

    it('names a total above every earlier total at the same game, and quotes it', () => {
      const history = [totalling(50), totalling(80), totalling(60)];
      const now = totalling(90);
      expect(earnedTitles(now, a, history)).toContain('personalBest');
      expect(foundValue(now, 'a', 'personalBest', history)).toBe(90);
      expect(suitedTitles(now, 'a', history)).toContain('personalBest');
    });

    it('needs a record beaten, not matched or beaten by an older game only', () => {
      const matched = [totalling(80)];
      expect(earnedTitles(totalling(80), a, matched)).not.toContain('personalBest');
      const older = [totalling(100), totalling(40)];
      expect(earnedTitles(totalling(60), a, older)).not.toContain('personalBest');
    });

    it('needs an earlier game of the same name', () => {
      const other = [totalling(500, 'Other')];
      expect(earnedTitles(totalling(10), a, other)).not.toContain('personalBest');
      const mixed = [totalling(500, 'Other'), totalling(5)];
      expect(earnedTitles(totalling(10), a, mixed)).toContain('personalBest');
    });

    it('compares the totals of a catalogue game under all its names', () => {
      const history = [{ ...totalling(50, 'Belote'), catalogId: 'belote' }];

      expect(earnedTitles({ ...totalling(90, 'Belote du jeudi'), catalogId: 'belote' }, a, history)).toContain('personalBest');
    });

    it('reads a lower total as better where the lowest wins', () => {
      const history = [totalling(30, 'Test', lowest)];
      expect(earnedTitles(totalling(20, 'Test', lowest), a, history)).toContain('personalBest');
      expect(earnedTitles(totalling(40, 'Test', lowest), a, history)).not.toContain('personalBest');
    });

    it('does not compare totals scored under another win condition', () => {
      const history = [totalling(30, 'Test', lowest)];
      expect(earnedTitles(totalling(40), a, history)).not.toContain('personalBest');
    });

    it('is not earned by a guest, who has no earlier games', () => {
      expect(earnedTitles(game([{ a: 99 }]), a)).not.toContain('personalBest');
    });

    it('is earned by a seat that sets a record without winning', () => {
      const history = [totalling(1)];
      const now = { ...totalling(0), rounds: game([{ a: 5, b: 90 }]).rounds };
      expect(earnedTitles(now, a, history)).toContain('personalBest');
      expect(suitedTitles(now, 'a', history)).toContain('personalBest');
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

    it('reads only the two newest games', () => {
      const history = [placed(1), placed(3), placed(2)];
      expect(earnedTitles(placed(1), a, history)).toContain('stairs');
    });

    it('needs the third place first and the second just before', () => {
      const reversed = [placed(2), placed(3)];
      expect(earnedTitles(placed(1), a, reversed)).not.toContain('stairs');
      const interrupted = [placed(3), placed(1), placed(2)];
      expect(earnedTitles(placed(1), a, interrupted)).not.toContain('stairs');
      const short = [placed(2)];
      expect(earnedTitles(placed(1), a, short)).not.toContain('stairs');
    });

    it('names a win only', () => {
      const history = [placed(3), placed(2)];
      expect(earnedTitles(placed(2), a, history)).not.toContain('stairs');
    });
  });

  describe('the title of a return', () => {
    const DAY_MS = 86_400_000;
    const a = toParticipantId('a');
    /** A game seat a wins, started `days` after the end of `since`. */
    function after(since: FinishedGame, days: number): FinishedGame {
      const startedAt = since.endedAt + days * DAY_MS;
      return { ...played('a'), startedAt, endedAt: startedAt + 1 };
    }

    it('names a win after at least 30 days without a game, and quotes the days', () => {
      const last = played('b');
      const now = after(last, 30);
      expect(earnedTitles(now, a, [last])).toContain('backInBusiness');
      expect(foundValue(now, 'a', 'backInBusiness', [last])).toBe(30);
      expect(suitedTitles(now, 'a', [last])).toContain('backInBusiness');
    });

    it('leaves a shorter break out', () => {
      const last = played('b');
      expect(earnedTitles(after(last, 29), a, [last])).not.toContain('backInBusiness');
    });

    it('measures the break from the newest earlier game', () => {
      const old = played('a');
      const recent = { ...played('a'), endedAt: old.endedAt + 100 * DAY_MS };
      expect(earnedTitles(after(recent, 10), a, [old, recent])).not.toContain('backInBusiness');
    });

    it('names a win only, and a player with an earlier game', () => {
      const last = played('b');
      const now = after(last, 90);
      expect(earnedTitles(now, toParticipantId('b'), [last])).not.toContain('backInBusiness');
      expect(earnedTitles(now, a)).not.toContain('backInBusiness');
    });

    it('is told the same by the log that settles on save as by the one that backfills', () => {
      const last = played('b');
      const now = after(last, 45);
      const log = createResultLog();
      log.record(last);
      expect(log.pastOf(now)).toEqual(pastIn(now, [last]));
      expect(qualifiedTitles(titleTimeline(now, log.pastOf(now)), a).map((q) => q.def.id)).toContain('backInBusiness');
    });
  });

  it('keeps the final total, the win condition and the end of each earlier game', () => {
    const earlier: FinishedGame = { ...played('a'), rulesSnapshot: { ...QUICK_RULES, winCondition: 'lowest' } };
    const [result] = firstOf(required(pastIn(played('a'), [earlier]).get(toParticipantId('a')), 'results of seat a'), 1, 'results');
    expect(result).toMatchObject({ total: 10, winCondition: 'lowest', endedAt: earlier.endedAt });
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

  it('settles the same titles every time, which storedTitles reads back in ranking order', () => {
    const now = played('a');
    const titles = settleTitles(now, []);
    expect(settleTitles(now, [])).toEqual(titles);
    expect(storedTitles({ ...now, titles }).map((t) => t.participantId)).toEqual(['a', 'b', 'c']);
  });

  it('gives a stored title the grade the catalogue holds for it', () => {
    const now = { ...played('a'), titles: { a: { id: 'miracle' as TitleId }, b: { id: 'silver' as TitleId } } };
    expect(storedTitles(now).map((t) => [t.id, t.rarity])).toEqual([
      ['miracle', 'legendary'],
      ['silver', 'common'],
    ]);
  });

  it('skips a stored title this version does not know', () => {
    const now = { ...played('a'), titles: { a: { id: 'fromTheFuture' as TitleId } } };
    expect(storedTitles(now)).toEqual([]);
  });

  describe('the title of the previous game', () => {
    const received: Record<string, EarnedTitle> = { a: { id: 'backToBack' } };
    // a wins by a margin, so back to back and comfortable (both common) are open to the same seat.
    const winByAMargin = (): FinishedGame => ({ ...played('a'), rounds: game([{ a: 10, b: 4, c: 4 }]).rounds });
    /** How many of 300 games, each with its own draw, give seat a back to back after `history`. */
    const repeats = (history: readonly Game[]): number => {
      const now = winByAMargin();
      const titled = Array.from({ length: 300 }, (_, n) => ({ ...now, id: toGameId(`draw${n}`) }));
      return titled.filter((g) => gameTitles(g, history).some((t) => t.participantId === 'a' && t.id === 'backToBack')).length;
    };

    it('is not given again to the player while another title suits the seat', () => {
      expect(repeats([{ ...played('a'), titles: received }])).toBe(0);
    });

    it('is left aside while another title suits the seat', () => {
      // b alone in second place of three, which meets silver and the titles of the seat above the last.
      const before = { ...played('a'), rounds: game([{ a: 10, b: 6 }]).rounds };
      const now = { ...played('a'), rounds: game([{ a: 10, b: 4 }]).rounds };
      const history = [{ ...before, titles: { b: { id: 'silver' as TitleId } } }];
      expect(suitedTitles(now, 'b', history)).toContain('silver');
      expect(gameTitles(now, history).find((t) => t.participantId === 'b')?.id).not.toBe('silver');
    });

    it('is given again after one game in between, less often than a title never received', () => {
      const titled = { ...played('a'), titles: received };
      const untitled = played('a');
      const between = played('a');
      expect(repeats([titled, between])).toBeGreaterThan(0);
      expect(repeats([titled, between])).toBeLessThan(repeats([untitled, between]));
    });

    it('is read from the games before the one being worked out, not from that game', () => {
      const now = played('a');
      const settled = settleTitles(now, []);
      expect(settleTitles(now, [{ ...now, titles: settled }])).toEqual(settled);
    });
  });
});

describe('the titles of a game that keeps none', () => {
  const unsettled: FinishedGame = game([{ a: 3, b: 1 }], {}, ['a', 'b']);

  it('are none for storedTitles', () => {
    expect(storedTitles(unsettled)).toEqual([]);
  });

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

  it('keeps the titles given while the rounds stay the same', () => {
    const registered = {
      ...finished,
      participants: finished.participants.map((p) => ({ id: p.id, color: p.color, playerId: toPlayerId(`p${p.id}`) })),
    };
    expect(titlesOnSave(registered, { ...finished, titles: kept }, [])).toBe(kept);
  });

  it('keeps them when the same rounds come back with their keys in another order', () => {
    const reordered = { ...finished, rounds: [{ scores: { b: 1, a: 3 }, index: 1 }] };
    expect(titlesOnSave(reordered, { ...finished, titles: kept }, [])).toBe(kept);
  });

  it('works the titles out again when the rounds change', () => {
    const edited = { ...finished, rounds: [{ index: 1, scores: { a: 1, b: 3 } }] };
    expect(titlesOnSave(edited, { ...finished, titles: kept }, [])).not.toEqual(kept);
  });
});

describe('backfillTitles', () => {
  const finished = (id: string, endedAt: number): FinishedGame => ({ ...game([{ a: 3, b: 1 }], {}, ['a', 'b']), id: toGameId(id), endedAt });

  it('settles finished games without titles, oldest first, and leaves the others', () => {
    const settled = backfillTitles([
      finished('late', 9),
      { ...finished('kept', 5), titles: {} },
      finished('early', 1),
      asRunning(finished('live', 3)),
    ]);
    expect(settled.map((g) => g.id)).toEqual(['early', 'late']);
    expect(settled.map((g) => Object.keys(g.titles ?? {}).length)).toEqual([2, 2]);
  });

  it('settles nothing when every finished game holds its titles or has no round', () => {
    expect(backfillTitles([{ ...finished('kept', 5), titles: {} }, { ...finished('empty', 6), rounds: [] }, asRunning(finished('live', 3))])).toEqual(
      []
    );
  });

  it('gives back every game in its place, the settled ones with their titles', () => {
    const kept = { ...finished('kept', 5), titles: {} };
    const games = withBackfilledTitles([finished('late', 9), kept]);
    expect(games.map((g) => g.id)).toEqual(['late', 'kept']);
    const [late] = firstOf(games, 1, 'games');
    expect(isFinished(late) && Object.keys(late.titles ?? {})).toHaveLength(2);
    expect(games[1]).toBe(kept);
  });

  it('reads each game against the games settled before it', () => {
    const seats = (g: FinishedGame): FinishedGame => ({
      ...g,
      participants: [
        { id: toParticipantId('a'), playerId: toPlayerId('p1'), color: 0 },
        { id: toParticipantId('b'), playerId: toPlayerId('p2'), color: 1 },
      ],
    });
    const early = seats(finished('early', 1));
    const late = seats(finished('late', 9));
    const [settledEarly, settledLate] = firstOf(backfillTitles([late, early]), 2, 'settled games');
    expect(settledEarly.titles).toEqual(settleTitles(early, []));
    expect(settledLate.titles).toEqual(settleTitles(late, [settledEarly]));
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

    const settled = backfillTitles(games);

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

  it('counts once the title of a team seat the player sits in', () => {
    const team = { id: toParticipantId('t'), color: 0, members: [{ playerId: toPlayerId('pa') }, { playerId: toPlayerId('pb') }] };
    const games = [{ ...finished('g1', { t: 'closer' }), participants: [team] }];

    expect(titleCollection(games, toPlayerId('pa'))).toEqual([{ id: 'closer', rarity: 'common', count: 1 }]);
  });
});

describe('neverLast', () => {
  it('is not drawn by a seat that shares the last place of a game of points', () => {
    const tiedAtTheFoot = game(
      [
        { a: 10, b: 5, c: 1, d: 1 },
        { a: 10, b: 5, c: 1, d: 1 },
      ],
      {},
      ['a', 'b', 'c', 'd']
    );

    expect(earnedTitles(tiedAtTheFoot, toParticipantId('c'))).toContain('neverLast');
    expect(suitedTitles(tiedAtTheFoot, 'c')).not.toContain('neverLast');
  });

  it('is not drawn by a player out of a Mölkky game won by the last player in', () => {
    // b then c miss three times in a row while a scores once and misses twice: a stays in and wins on 9.
    const throws = [molkkyThrow('a', 9), ...['b', 'c', 'a', 'b', 'c', 'a', 'b', 'c'].map((by) => molkkyThrow(by))];
    const survival = finishGame(aMolkkyGame(throws, ['a', 'b', 'c']), 'lastStanding', 0);

    expect(earnedTitles(survival, toParticipantId('b'))).toContain('neverLast');
    expect(suitedTitles(survival, 'b')).not.toContain('neverLast');
  });
});
