import { describe, expect, it } from '@jest/globals';
import { seededRandom } from '@/lib/random';
import { checkEnd } from '@/domain/game/endConditions';
import { toParticipantId } from '@/domain/game/ids';
import type { Participant } from '@/domain/game/types';
import { assertWritable, replayYamsRounds } from '@/domain/rulesets/yams/yams';
import { BOTS } from './bots';
import { playGame } from './botGame';
import { playSkyjoRound, skyjoDeck } from './skyjoBot';
import { tarotBot } from './tarotBot';
import { playUnoHand, unoDeck } from './unoBot';
import { yamsBot } from './yamsBot';

const seatsOf = (count: number): Participant[] =>
  Array.from({ length: count }, (_, i) => ({ id: toParticipantId(`s${i}`), guestName: `g${i}`, color: i }));
const skillsOf = (count: number): number[] => Array.from({ length: count }, (_, i) => i / Math.max(1, count - 1));

describe.each(BOTS)('$id bot', (bot) => {
  const games = Array.from({ length: bot.sizes[1] - bot.sizes[0] + 1 }, (_, i) => bot.sizes[0] + i).flatMap((count) =>
    Array.from({ length: 12 }, (_, n) => {
      const participants = seatsOf(count);
      return { participants, ...playGame({ bot, random: seededRandom(`${bot.id}-${count}-${n}`), participants, skills: skillsOf(count) }) };
    })
  );

  it('plays the same game from the same seed', () => {
    const participants = seatsOf(bot.sizes[0]);
    const play = (): ReturnType<typeof playGame> =>
      playGame({ bot, random: seededRandom('again'), participants, skills: skillsOf(participants.length) });
    expect(play()).toEqual(play());
  });

  it('scores every seat in every round', () => {
    for (const { participants, rounds } of games) {
      for (const round of rounds) expect(Object.keys(round.scores).sort()).toEqual(participants.map((p) => p.id).sort());
    }
  });

  it('numbers the rounds from 1', () => {
    for (const { rounds } of games) expect(rounds.map((r) => r.index)).toEqual(rounds.map((_, i) => i + 1));
  });

  it('ends on the rules and never before', () => {
    for (const { participants, rounds, endReason } of games) {
      if (endReason === 'manual') continue;
      const rulesSnapshot = bot.rules;
      expect(checkEnd({ participants, rounds: rounds.slice(0, -1), rulesSnapshot }).ended).toBe(false);
      expect(checkEnd({ participants, rounds, rulesSnapshot })).toMatchObject({ ended: true, reason: endReason });
    }
  });
});

describe('Yams bots', () => {
  it('write only boxes the sheet accepts, scored as the app replays them', () => {
    const participants = seatsOf(4);
    const { rounds } = playGame({ bot: yamsBot, random: seededRandom('yams'), participants, skills: skillsOf(4) });
    expect(rounds).toHaveLength(13);
    rounds.forEach((round, i) => assertWritable(rounds.slice(0, i), round.yams ?? {}));
    expect(replayYamsRounds(rounds)).toEqual(rounds);
  });
});

describe('Uno bots', () => {
  it('deal a deck of 108 cards', () => expect(unoDeck()).toHaveLength(108));

  it.each([2, 5, 8])('give the whole pot to the one seat that went out, at %i seats, without hitting the turn limit', (count) => {
    const random = seededRandom(`uno-hands-${count}`);
    const seats = skillsOf(count).map((skill, i) => ({ id: toParticipantId(`s${i}`), skill }));
    for (let n = 0; n < 150; n++) {
      const { scores, capped } = playUnoHand(random, seats, n % count);
      expect(capped).toBe(false);
      expect(Object.values(scores).filter((points) => points > 0).length).toBeLessThanOrEqual(1);
    }
  });
});

describe('Skyjo bots', () => {
  it('deal a deck of 150 cards', () => expect(skyjoDeck()).toHaveLength(150));

  it.each([2, 4, 8])('count grids a grid can add up to, doubled at most once, at %i seats, without hitting the turn limit', (count) => {
    const random = seededRandom(`skyjo-rounds-${count}`);
    const seats = skillsOf(count).map((skill, i) => ({ id: toParticipantId(`s${i}`), skill }));
    for (let n = 0; n < 200; n++) {
      const { scores, capped } = playSkyjoRound(random, seats);
      expect(capped).toBe(false);
      for (const points of Object.values(scores)) expect(points).toBeGreaterThanOrEqual(-24);
      for (const points of Object.values(scores)) expect(points).toBeLessThanOrEqual(288);
    }
  });
});

describe('Skyjo skill', () => {
  const meanScore = (skill: number): number => {
    const random = seededRandom('skyjo-skill');
    const seats = Array.from({ length: 4 }, (_, i) => ({ id: toParticipantId(`s${i}`), skill }));
    const rounds = Array.from({ length: 300 }, () => Object.values(playSkyjoRound(random, seats).scores));
    return rounds.flat().reduce((total, points) => total + points, 0) / (rounds.length * seats.length);
  };

  it('scores a careful table lower than a careless one', () => {
    expect(meanScore(0.95)).toBeLessThan(meanScore(0.15));
  });
});

describe('Tarot bots', () => {
  it('add up to zero in every deal', () => {
    for (let n = 0; n < 60; n++) {
      const participants = seatsOf(3 + (n % 3));
      const { rounds } = playGame({ bot: tarotBot, random: seededRandom(`tarot-${n}`), participants, skills: skillsOf(participants.length) });
      for (const round of rounds) expect(Object.values(round.scores).reduce((total, points) => total + points, 0)).toBe(0);
    }
  });
});
