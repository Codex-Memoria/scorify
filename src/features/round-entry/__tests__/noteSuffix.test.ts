import { describe, expect, it } from '@jest/globals';
import { toGameId, toParticipantId } from '@/domain/game/ids';
import { roundDraft, roundSetup } from '@/domain/game/roundDraft';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { Rules, RunningGame } from '@/domain/game/types';
import { noteSuffixOf, suffixLine } from '@/features/round-entry/utils/noteSuffix';
import de from '@/i18n/de';
import en from '@/i18n/en';
import es from '@/i18n/es';
import fr from '@/i18n/fr';
import itDict from '@/i18n/it';
import nl from '@/i18n/nl';
import pl from '@/i18n/pl';
import pt from '@/i18n/pt';
import { bySeat, seatIds } from '@/test/seats';

const ROUND_TOTAL_RULES: Rules = { ...QUICK_RULES, roundTotal: 100 };

/** The draft of the first round of a two-seat game, `text` typed in the seats of `entered`. */
function draftOf(rules: Rules, text: Readonly<Record<string, string>>, entered: readonly string[]): ReturnType<typeof roundDraft> {
  const game: RunningGame = {
    id: toGameId('g'),
    templateId: null,
    name: 'Test',
    rulesSnapshot: rules,
    participants: [
      { id: toParticipantId('a'), guestName: 'Ana', color: 0 },
      { id: toParticipantId('b'), guestName: 'Ben', color: 1 },
    ],
    rounds: [],
    status: 'running',
    startedAt: 0,
  };

  return roundDraft(game, { setup: roundSetup(game), text: bySeat(text), entered: new Set(seatIds(...entered)) });
}

describe('noteSuffixOf', () => {
  it('says what is left of the round total while several seats have no score', () => {
    const draft = draftOf(ROUND_TOTAL_RULES, {}, []);

    expect(noteSuffixOf(fr, { rules: ROUND_TOTAL_RULES, draft, dealerMember: undefined })).toBe(fr.round.remaining(fr.format.score(100)));
  });

  it('says the dealer, what is left, the deduced score and the gap, in that order', () => {
    // A draft holds one of the three at a time; the combination only pins the order the parts are joined in.
    const typed = draftOf(ROUND_TOTAL_RULES, { a: '70', b: '50' }, ['a', 'b']);
    const draft = { ...typed, remaining: 40, auto: { participantId: toParticipantId('b'), value: 30 } };

    expect(noteSuffixOf(fr, { rules: ROUND_TOTAL_RULES, draft, dealerMember: 'Ana' })).toBe(
      [
        fr.round.dealer('Ana'),
        fr.round.remaining(fr.format.score(40)),
        fr.round.deduced,
        fr.round.gap(fr.format.score(120), fr.format.score(100)),
      ].join('')
    );
  });
});

describe('suffixLine', () => {
  it('leaves an empty suffix empty', () => {
    expect(suffixLine('')).toBe('');
  });

  it.each([
    ['fr', fr],
    ['en', en],
    ['de', de],
    ['es', es],
    ['it', itDict],
    ['nl', nl],
    ['pl', pl],
    ['pt', pt],
  ])('finds the separator in front of every part of the %s suffix', (_locale, tr) => {
    const parts = [tr.round.dealer('Ana'), tr.round.remaining('40'), tr.round.deduced, tr.round.gap('300', '162')];

    expect(parts.map((part) => suffixLine(part) !== part)).toEqual([true, true, true, true]);
  });
});
