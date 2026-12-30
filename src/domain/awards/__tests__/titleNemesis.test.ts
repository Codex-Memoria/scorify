import { beforeEach, describe, expect, it } from '@jest/globals';
import { QUICK_RULES } from '@/domain/game/scoring';
import { qualifiedTitles, titleTimeline } from '@/domain/awards/awardTitles';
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
  it('is not earned on a tie in the current game', () => {
    const history = aheadOfB(4);

    expect(nemesisOf(scoring({ a: 2, b: 2 }), 'a', history)).toBeUndefined();
  });

  it('ignores a tie older than the streak', () => {
    const history = [scoring({ a: 2, b: 2 }), ...aheadOfB(4)];

    expect(nemesisOf(scoring({ a: 3, b: 2 }), 'a', history)).toEqual({ value: 5, rival: 'b' });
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
