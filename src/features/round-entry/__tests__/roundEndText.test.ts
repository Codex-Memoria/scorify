import { describe, expect, it } from '@jest/globals';
import { roundEndText } from '@/features/round-entry/utils/roundEndText';
import de from '@/i18n/de';
import en from '@/i18n/en';
import es from '@/i18n/es';
import fr from '@/i18n/fr';
import itDict from '@/i18n/it';
import nl from '@/i18n/nl';
import pl from '@/i18n/pl';
import pt from '@/i18n/pt';

const DICTIONARIES = Object.entries({ fr, en, de, es, it: itDict, pt, nl, pl });

describe('roundEndText', () => {
  it('says the seats tied at the top win together', () => {
    const outcome = { names: ['Ana', 'Ben'], total: 120 };
    expect(roundEndText(fr, { reason: 'target', who: ['Ana', 'Ben'], target: 100, outcome })).toBe(
      'Ana et Ben franchissent 100\u00A0: Ana et Ben gagnent ensemble.'
    );
  });
});

describe('the sentences about a team', () => {
  const outcome = { names: ['Les Bleus'], total: 120, team: true as const };

  it('says a team reached the target and won, with no verb after its name', () => {
    expect(roundEndText(fr, { reason: 'target', who: ['Les Bleus'], target: 100, team: true, outcome })).toBe(
      'Les Bleus, objectif 100 atteint. Victoire : Les Bleus avec 120.'
    );
    expect(roundEndText(fr, { reason: 'target', who: ['Les Bleus'], target: 100, team: true })).toBe(
      'Les Bleus, objectif 100 atteint : la partie se termine à la validation.'
    );
  });
});

describe.each(DICTIONARIES)('%s sentences about a team', (_locale, tr) => {
  it('hold the score once, so the banner can set it apart, and the name', () => {
    for (const text of [
      tr.round.reachedTeam('Les Bleus', '\u0001'),
      tr.roundWords.round.finalRoundTeam('Les Bleus', '\u0001', 'Ana'),
      tr.finalScore.winsTeam('Les Bleus', '\u0001'),
    ]) {
      expect(text.split('\u0001')).toHaveLength(2);
      expect(text).toContain('Les Bleus');
    }
  });
});

describe.each(DICTIONARIES)('%s winner sentence', (_locale, tr) => {
  it('holds the total once, so the banner can set it apart', () => {
    expect(tr.finalScore.wins('Ana', '\u0001').split('\u0001')).toHaveLength(2);
  });
});

describe('roundEndText with a winner sentence that does not hold the total once', () => {
  it('says the sentence whole, its total unmarked', () => {
    const twice = { ...fr, finalScore: { ...fr.finalScore, wins: (who: string, total: string) => `${who} ${total} ${total}` } };
    const outcome = { names: ['Ana'], total: 120 };

    expect(roundEndText(twice, { reason: 'last', outcome })).toBe(`Dernier tour\u00A0: Ana ${fr.format.score(120)} ${fr.format.score(120)}.`);
  });
});
