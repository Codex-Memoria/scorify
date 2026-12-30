import { describe, expect, it } from '@jest/globals';
import { QUICK_RULES, ranking } from '@/domain/game/scoring';
import { toParticipantId } from '@/domain/game/ids';
import type { Participant } from '@/domain/game/types';
import fr from '@/i18n/fr';
import { finalVerdict } from '@/features/round-entry/utils/finalScore';

const participants: readonly Participant[] = [
  { id: toParticipantId('a'), guestName: 'Ana', color: 0 },
  { id: toParticipantId('b'), guestName: 'Ben', color: 1 },
];
const name = (p: { guestName?: string | undefined }) => p.guestName ?? '';
const verdict = (values: Record<string, number | null>, rules = QUICK_RULES) => {
  const scores = Object.fromEntries(Object.entries(values).map(([id, v]) => [id, v ?? 0]));
  const ranked = ranking({ participants, rounds: [{ index: 1, scores }], rulesSnapshot: rules });
  return finalVerdict(fr, name, { rules, participants, values, ranked });
};

describe('finalVerdict', () => {
  it('says how many totals are left while one is not typed', () => {
    expect(verdict({ a: 30, b: null })).toEqual({ text: fr.finalScore.left(1), tone: 'muted' });
  });

  it('names the winner with their total', () => {
    expect(verdict({ a: 30, b: 12 })).toEqual({ text: fr.finalScore.wins('Ana', fr.format.score(30)), tone: 'success' });
  });
});
