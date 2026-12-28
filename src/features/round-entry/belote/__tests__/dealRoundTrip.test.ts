import { describe, expect, it } from '@jest/globals';
import { decodeGame } from '@/domain/decode/decodeGame';
import { toParticipantId } from '@/domain/game/ids';
import type { DealRecord } from '@/domain/game/types';
import type { Trump } from '@/domain/rulesets/belote/belote';
import { announcementValues, COINCHE_TRUMPS, SUITS } from '@/domain/rulesets/belote/belote';
import { recordedDealOf, scoreOfDeal } from '@/domain/rulesets/belote/recordedDeal';
import { sameData } from '@/lib/equal';
import { seededRandom } from '@/lib/random';
import { aBeloteGame } from '@/test/aBeloteGame';
import { required } from '@/test/required';
import type { BeloteBonuses, BonusAction } from '../utils/bonusReducer';
import { bonusReducer, NO_BONUSES } from '../utils/bonusReducer';

const A = toParticipantId('a');
const B = toParticipantId('b');
const SEQUENCES = 300;

/** A random action of the sheet. */
function actionOf(rand: () => number, bonuses: BeloteBonuses, trumps: readonly Trump[]): BonusAction {
  const int = (n: number): number => Math.floor(rand() * n);
  const teamId = rand() < 0.5 ? A : B;
  switch (int(5)) {
    case 0:
      return { type: 'pickTrump', trump: required(trumps[int(trumps.length)], 'a trump') };
    case 1:
      return { type: 'addBelote', teamId };
    case 2:
      return { type: 'removeBelote', teamId };
    case 3: {
      const announcements = announcementValues(bonuses.trump);

      return { type: 'announce', teamId, announcement: required(announcements[int(announcements.length)], 'an announcement').key };
    }
    default:
      return { type: 'withdraw', teamId, index: int(3) };
  }
}

describe.each([
  ['belote', SUITS],
  ['coinche', COINCHE_TRUMPS],
] as const)('the deal a %s sheet ends in', (calculator, trumps) => {
  it('is stored in a form that reads back as it was stored, whatever the sheet did to reach it', () => {
    const problems: string[] = [];
    for (let seed = 0; seed < SEQUENCES; seed++) {
      const rand = seededRandom(`${calculator}-${seed}`);
      const int = (n: number): number => Math.floor(rand() * n);
      let bonuses = NO_BONUSES;
      for (let step = int(14); step > 0; step--) bonuses = bonusReducer(bonuses, actionOf(rand, bonuses, trumps));
      const deal: DealRecord = recordedDealOf({
        ...bonuses,
        taker: rand() < 0.5 ? A : B,
        takerPoints: int(163),
        capot: required((['none', 'none', 'taker', 'defense'] as const)[int(4)], 'a capot'),
        ...(calculator === 'coinche' ? { bid: { contract: 100, coinche: 'none' } } : {}),
      });
      const game = aBeloteGame({ calculator });
      const stored = { ...game, rounds: [{ index: 1, scores: scoreOfDeal(game, deal, 0).scores, deal }] };

      const decoded = decodeGame(JSON.parse(JSON.stringify(stored)));
      if (!decoded.ok) problems.push(`${seed}: ${decoded.error.message}`);
      else if (!sameData(decoded.value, stored)) problems.push(`${seed}: does not read back as it was stored`);
    }

    expect(problems).toEqual([]);
  });

  it('keeps no zero and no empty list, which the sheet leaves when a belote or an announcement is taken back', () => {
    const withBelote = bonusReducer(NO_BONUSES, { type: 'addBelote', teamId: A });
    const held = bonusReducer(withBelote, { type: 'removeBelote', teamId: A });
    const announced = bonusReducer(held, { type: 'announce', teamId: B, announcement: 'tierce' });
    const withdrawn = bonusReducer(announced, { type: 'withdraw', teamId: B, index: 0 });

    expect(withdrawn).toMatchObject({ belotes: { a: 0 }, announced: { b: [] } });
    expect(recordedDealOf({ ...withdrawn, taker: A, takerPoints: 100, capot: 'none' })).toMatchObject({ belotes: {}, announced: {} });
  });
});
