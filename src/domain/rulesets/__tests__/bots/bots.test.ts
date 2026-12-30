import { describe, expect, it } from '@jest/globals';
import { seededRandom } from '@/lib/random';
import { checkEnd } from '@/domain/game/endConditions';
import { toParticipantId } from '@/domain/game/ids';
import type { Participant } from '@/domain/game/types';
import { BOTS } from './bots';
import { playGame } from './botGame';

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

  it('scores every seat in every round', () => {
    for (const { participants, rounds } of games) {
      for (const round of rounds) expect(Object.keys(round.scores).sort()).toEqual(participants.map((p) => p.id).sort());
    }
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
