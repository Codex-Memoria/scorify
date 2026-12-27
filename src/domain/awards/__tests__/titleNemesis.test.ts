import { beforeEach, describe, expect, it } from '@jest/globals';
import { seededRandom } from '@/lib/random';
import { QUICK_RULES } from '@/domain/game/scoring';
import { awardTitles, qualifiedTitles, settleTitles, storedTitles, titleTimeline } from '@/domain/awards/awardTitles';
import { TITLE_PLACES } from '@/domain/awards/titlePlaces';
import { pastResults } from '@/domain/awards/titleHistory';
import type { FinishedGame, Game, Participant } from '@/domain/game/types';
import { toGameId, toParticipantId, toPlayerId } from '@/domain/game/ids';
import { playedNewestFirst } from '@/domain/game/lifecycle';
import { required } from '@/test/required';
import { bySeat } from '@/test/seats';

/** What the title of the rival always beaten finds for a seat: the streak and the rival's seat. */
interface Nemesis {
  readonly value: number | undefined;
  readonly rival: string | undefined;
}

let ended = 0;
// Each test numbers its games from one, whatever ran before it; a game ends after the ones made before it.
beforeEach(() => {
  ended = 0;
});

const registered = (id: string, color: number): Participant => ({ id: toParticipantId(id), playerId: toPlayerId(`p${id}`), color });
const guest = (id: string, color: number): Participant => ({ id: toParticipantId(id), guestName: `Guest ${id}`, color });
const team = (id: string, color: number, ...members: readonly string[]): Participant => ({
  id: toParticipantId(id),
  members: members.map((m) => (m.startsWith('p') ? { playerId: toPlayerId(m) } : { guestName: m })),
  color,
});

/** A finished game of `name` where the registered seats of `totals` score their total in a single round. */
function scoring(totals: Readonly<Record<string, number>>, name = 'Test'): FinishedGame {
  ended += 1;
  return {
    id: toGameId(`g${ended}`),
    templateId: null,
    name,
    rulesSnapshot: QUICK_RULES,
    participants: Object.keys(totals).map(registered),
    rounds: [{ index: 1, scores: bySeat(totals) }],
    status: 'finished',
    endReason: 'manual',
    startedAt: ended,
    endedAt: ended,
  };
}

/** `count` games where a finishes ahead of b. */
const aheadOfB = (count: number): FinishedGame[] => Array.from({ length: count }, () => scoring({ a: 3, b: 2 }));

/** The same game with other seats at the table. */
const seated = (g: FinishedGame, ...participants: readonly Participant[]): FinishedGame => ({ ...g, participants });

const pastIn = (g: FinishedGame, history: readonly Game[]) => pastResults(g, playedNewestFirst(history));

/** The nemesis title seat `id` meets in `now` after `history`. */
function nemesisOf(now: FinishedGame, id: string, history: readonly Game[]): Nemesis | undefined {
  const found = qualifiedTitles(titleTimeline(now, pastIn(now, history)), toParticipantId(id)).find((q) => q.def.id === 'nemesis');
  return found && { value: found.value, rival: found.rival };
}

describe('the title of a rival always beaten', () => {
  it('names a player ahead of the same rival five games in a row, the current one included, and quotes the streak', () => {
    const history = aheadOfB(4);

    expect(nemesisOf(scoring({ a: 3, b: 2 }), 'a', history)).toEqual({ value: 5, rival: 'b' });
  });

  it('counts a longer streak', () => {
    const history = aheadOfB(7);

    expect(nemesisOf(scoring({ a: 3, b: 2 }), 'a', history)).toEqual({ value: 8, rival: 'b' });
  });

  it('needs five games, not four', () => {
    const history = aheadOfB(3);

    expect(nemesisOf(scoring({ a: 3, b: 2 }), 'a', history)).toBeUndefined();
  });

  it('counts the games whatever they are', () => {
    const history = ['Uno', 'Tarot', 'Skyjo', 'Uno'].map((name) => scoring({ a: 3, b: 2 }, name));

    expect(nemesisOf(scoring({ a: 3, b: 2 }, 'Yams'), 'a', history)).toEqual({ value: 5, rival: 'b' });
  });

  it('is earned only when the rival is strictly behind in the current game', () => {
    const history = aheadOfB(4);

    expect(nemesisOf(scoring({ a: 2, b: 3 }), 'a', history)).toBeUndefined();
  });

  it('is not earned on a tie in the current game', () => {
    const history = aheadOfB(4);

    expect(nemesisOf(scoring({ a: 2, b: 2 }), 'a', history)).toBeUndefined();
  });

  it('ends the streak at a tie', () => {
    const history = [...aheadOfB(4), scoring({ a: 2, b: 2 }), ...aheadOfB(1)];

    expect(nemesisOf(scoring({ a: 3, b: 2 }), 'a', history)).toBeUndefined();
  });

  it('ignores a tie older than the streak', () => {
    const history = [scoring({ a: 2, b: 2 }), ...aheadOfB(4)];

    expect(nemesisOf(scoring({ a: 3, b: 2 }), 'a', history)).toEqual({ value: 5, rival: 'b' });
  });

  it('ends the streak at a game the rival won', () => {
    const history = [...aheadOfB(4), scoring({ a: 2, b: 3 })];

    expect(nemesisOf(scoring({ a: 3, b: 2 }), 'a', history)).toBeUndefined();
  });

  it('skips a game the rival did not play, without breaking the streak', () => {
    const history = [...aheadOfB(2), scoring({ a: 3, c: 0 }), ...aheadOfB(2)];

    expect(nemesisOf(scoring({ a: 3, b: 2 }), 'a', history)).toEqual({ value: 5, rival: 'b' });
  });

  it('does not count a game the rival did not play', () => {
    const history = [...aheadOfB(3), scoring({ a: 3, c: 0 }), scoring({ a: 3, c: 0 })];

    expect(nemesisOf(scoring({ a: 3, b: 2 }), 'a', history)).toBeUndefined();
  });

  it('reads a past game the two shared a team in as a tie', () => {
    const history = [...aheadOfB(4), seated(scoring({ t: 3, c: 0 }), team('t', 0, 'pa', 'pb'), registered('c', 1))];

    expect(nemesisOf(scoring({ a: 3, b: 2 }), 'a', history)).toBeUndefined();
  });

  it('is never earned over a guest', () => {
    const history = aheadOfB(4);
    const now = seated(scoring({ a: 3, b: 2 }), registered('a', 0), guest('b', 1));

    expect(nemesisOf(now, 'a', history)).toBeUndefined();
  });

  it('is never earned over a team', () => {
    const history = aheadOfB(4);
    const now = seated(scoring({ a: 3, b: 2 }), registered('a', 0), team('b', 1, 'pb', 'Bo'));

    expect(nemesisOf(now, 'a', history)).toBeUndefined();
  });

  it('is never earned by a guest', () => {
    const history = aheadOfB(4);
    const now = seated(scoring({ a: 3, b: 2 }), guest('a', 0), registered('b', 1));

    expect(nemesisOf(now, 'a', history)).toBeUndefined();
  });

  it('is never earned by a team', () => {
    const history = aheadOfB(4);
    const now = seated(scoring({ a: 3, b: 2 }), team('a', 0, 'pa', 'Ana'), registered('b', 1));

    expect(nemesisOf(now, 'a', history)).toBeUndefined();
  });

  it('is never earned by the last seat, which has no one behind it', () => {
    const history = aheadOfB(4);

    expect(nemesisOf(scoring({ a: 0, b: 2 }), 'a', history)).toBeUndefined();
  });

  describe('with several rivals', () => {
    /** Games a finishes ahead of b and c in, then ahead of c alone `alone` times. */
    const against = (together: number, alone = 0): FinishedGame[] => [
      ...Array.from({ length: together }, () => scoring({ a: 5, c: 1, b: 3 })),
      ...Array.from({ length: alone }, () => scoring({ a: 5, c: 1 })),
    ];

    it('picks the rival beaten the most games in a row', () => {
      const history = against(4, 1);

      expect(nemesisOf(scoring({ a: 5, b: 3, c: 1 }), 'a', history)).toEqual({ value: 6, rival: 'c' });
    });

    it('picks, on an equal streak, the rival ranked best in this game', () => {
      const history = against(4);

      expect(nemesisOf(scoring({ a: 5, c: 1, b: 3 }), 'a', history)).toEqual({ value: 5, rival: 'b' });
    });

    it('picks, on an equal streak and an equal rank, the first in ranking order', () => {
      const history = against(4);

      expect(nemesisOf(scoring({ a: 5, c: 2, b: 2 }), 'a', history)).toEqual({ value: 5, rival: 'c' });
    });
  });

  it('suits every band but the last, which has no one behind it', () => {
    expect(TITLE_PLACES.nemesis).toEqual(['winner', 'podium', 'middle', 'bottom']);
  });

  describe('as a title a game gives', () => {
    // a is second of three and ahead of b for the fifth game: silver and the nemesis are open to it.
    const earlier = (): FinishedGame[] => Array.from({ length: 4 }, () => scoring({ c: 9, a: 5, b: 2 }));
    /** A game, among 300 with each their own draw, that gives the title to a. */
    const gameGivingIt = (history: readonly Game[]): FinishedGame => {
      const latest = Math.max(...history.map((g) => (g.status === 'finished' ? g.endedAt : 0)));
      const draws = Array.from({ length: 300 }, (_, n): FinishedGame => ({
        ...scoring({ c: 9, a: 5, b: 2 }),
        id: toGameId(`draw${n}`),
        endedAt: latest + 1,
      }));
      return required(
        draws.find((g) => awardTitles(g, seededRandom(g.id), pastIn(g, history)).some((t) => t.id === 'nemesis')),
        'a game whose draw gives the title'
      );
    };

    it('carries the rival of the seat that earned it', () => {
      const history = earlier();
      const game = gameGivingIt(history);
      const titles = awardTitles(game, seededRandom(game.id), pastIn(game, history));

      expect(titles.find((t) => t.id === 'nemesis')).toMatchObject({ participantId: 'a', value: 5, rival: 'b' });
    });

    it('is kept on the game with its rival, and read back with it', () => {
      const history = earlier();
      const game = gameGivingIt(history);
      const earned = settleTitles(game, history);

      expect(earned).toMatchObject({ a: { id: 'nemesis', value: 5, rival: 'b' } });
      expect(storedTitles({ ...game, titles: earned }).find((t) => t.id === 'nemesis')).toMatchObject({ participantId: 'a', rival: 'b' });
    });
  });
});

describe('what a past game keeps of the ranking', () => {
  it('holds the final rank of every registered player, a team’s for its members, shared by the players of the game', () => {
    const before = seated(scoring({ a: 5, t: 3, c: 3 }), registered('a', 0), team('t', 1, 'pb', 'Bo'), registered('c', 2));
    const now = scoring({ a: 1, c: 0 });

    const past = pastIn(now, [before]);
    const ranksOfA = required(past.get(toParticipantId('a'))?.[0], 'the result of a').ranks;
    const ranksOfC = required(past.get(toParticipantId('c'))?.[0], 'the result of c').ranks;

    expect(Object.fromEntries(ranksOfA)).toEqual({ pa: 1, pb: 2, pc: 2 });
    expect(ranksOfC).toBe(ranksOfA);
  });
});
