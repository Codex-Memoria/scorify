import { describe, expect, it } from '@jest/globals';
import type { TimelineGame } from '@/domain/awards/timeline';
import { toParticipantId, toPlayerId } from '@/domain/game/ids';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { Participant, Rules } from '@/domain/game/types';
import { seatGameDetail } from '@/domain/stats/seatGameDetail';
import { aSavedMolkkyGame, molkkyThrow } from '@/test/molkkyGame';

const a = toParticipantId('a');
const b = toParticipantId('b');
const c = toParticipantId('c');

const seats: readonly Participant[] = [
  { id: toParticipantId('a'), playerId: toPlayerId('pa'), color: 0 },
  { id: toParticipantId('b'), playerId: toPlayerId('pb'), color: 1 },
  { id: toParticipantId('c'), guestName: 'Max', color: 2 },
];

function gameOf(rounds: readonly Record<string, number>[], winCondition: Rules['winCondition'] = 'highest', participants = seats): TimelineGame {
  return {
    participants,
    rounds: rounds.map((scores, i) => ({ index: i + 1, scores })),
    rulesSnapshot: { ...QUICK_RULES, winCondition },
  };
}

/** The seat's detail, for a seat the test names in `seats`. */
const detailOf = (game: TimelineGame, seat: string) => seatGameDetail(game, toParticipantId(seat));

describe('seatGameDetail', () => {
  const unfolding = gameOf([
    { a: 10, b: 5, c: 0 },
    { a: 0, b: 20, c: 0 },
    { a: 0, b: 0, c: 0 },
    { a: 30, b: 0, c: -5 },
  ]);

  it('counts the rounds after which the seat stood first, and the longest run of them', () => {
    expect([a, b, c].map((seat) => seatGameDetail(unfolding, seat)).map((d) => [d.rounds, d.roundsInLead, d.longestLeadStreak])).toEqual([
      [4, 2, 1],
      [4, 2, 2],
      [4, 0, 0],
    ]);
  });

  it('measures the gap to the first place in points, 0 for the first', () => {
    expect([a, b, c].map((seat) => seatGameDetail(unfolding, seat).gapToFirst)).toEqual([0, 15, 45]);
  });

  it('gives the best and the worst round score, and the average over the rounds', () => {
    expect(detailOf(unfolding, 'a').scores).toEqual({ best: 30, worst: 0, average: 10 });
    expect(detailOf(unfolding, 'c').scores).toEqual({ best: 0, worst: -5, average: -1.25 });
  });

  it('counts a tie for first as a round in the lead for every seat tied, and a streak through it', () => {
    const tied = gameOf([
      { a: 5, b: 5, c: 0 },
      { a: 0, b: 0, c: 0 },
    ]);

    expect([a, b, c].map((seat) => seatGameDetail(tied, seat)).map((d) => [d.roundsInLead, d.longestLeadStreak, d.gapToFirst])).toEqual([
      [2, 2, 0],
      [2, 2, 0],
      [0, 0, 5],
    ]);
  });

  it('puts the lowest total first where the lowest wins, and the lowest round score as the best', () => {
    const skyjo = gameOf(
      [
        { a: 10, b: 5, c: 20 },
        { a: 0, b: 20, c: 0 },
      ],
      'lowest'
    );

    expect(detailOf(skyjo, 'a')).toEqual({
      rounds: 2,
      roundsInLead: 1,
      longestLeadStreak: 1,
      gapToFirst: 0,
      scores: { best: 0, worst: 10, average: 5 },
    });
    expect(detailOf(skyjo, 'b')).toMatchObject({ roundsInLead: 1, gapToFirst: 15, scores: { best: 5, worst: 20 } });
    expect(detailOf(skyjo, 'c').gapToFirst).toBe(10);
  });

  it('gives the same best and worst score, and the score as the average, after one round', () => {
    expect(detailOf(gameOf([{ a: 7, b: 3, c: 1 }]), 'b')).toEqual({
      rounds: 1,
      roundsInLead: 0,
      longestLeadStreak: 0,
      gapToFirst: 4,
      scores: { best: 3, worst: 3, average: 3 },
    });
  });

  it('has no score figure and no one in the lead in a game without rounds, where every seat ranks first', () => {
    expect(detailOf(gameOf([]), 'a')).toEqual({ rounds: 0, roundsInLead: 0, longestLeadStreak: 0, gapToFirst: 0, scores: undefined });
  });

  it('counts a missing score as 0, as the totals do', () => {
    expect(detailOf(gameOf([{ a: 10 }, { b: 4 }]), 'c').scores).toEqual({ best: 0, worst: 0, average: 0 });
  });

  it('reads a team as one seat', () => {
    const teams: readonly Participant[] = [
      { id: toParticipantId('a'), color: 0, members: [{ playerId: toPlayerId('pa') }, { guestName: 'Léa' }] },
      { id: toParticipantId('b'), color: 1, teamName: 'Eux', members: [{ playerId: toPlayerId('pb') }] },
    ];
    const game = gameOf(
      [
        { a: 10, b: 30 },
        { a: 25, b: 0 },
      ],
      'highest',
      teams
    );

    expect(detailOf(game, 'a')).toMatchObject({ roundsInLead: 1, gapToFirst: 0, scores: { best: 25, worst: 10, average: 17.5 } });
    expect(detailOf(game, 'b')).toMatchObject({ roundsInLead: 1, gapToFirst: 5 });
  });

  it('throws for a seat the game does not have', () => {
    expect(() => detailOf(unfolding, 'zz')).toThrow('Seat zz is not in the game');
  });
});

describe('seatGameDetail of a Mölkky game ended by its last player in', () => {
  const miss = molkkyThrow;
  // Seat a is put out on its third miss; the saved game holds the 7 of a throw it made after the exit, more than the survivor b.
  const game = aSavedMolkkyGame([miss('a'), miss('a'), miss('a'), molkkyThrow('a', 7)], [{}, {}, {}, { a: 7 }], ['a', 'b']);

  it('counts the last round as led by the survivor, the rounds before it on the totals', () => {
    expect(detailOf(game, 'b')).toMatchObject({ rounds: 4, roundsInLead: 4, longestLeadStreak: 4, gapToFirst: 0 });
    expect(detailOf(game, 'a')).toMatchObject({ rounds: 4, roundsInLead: 3, longestLeadStreak: 3, gapToFirst: 7 });
  });
});
