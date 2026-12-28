import { describe, expect, it } from '@jest/globals';
import { QUICK_RULES } from '@/domain/game/scoring';
import { boxCredits, boxTiles } from '@/features/library/utils/boxFacts';
import fr from '@/i18n/fr';

const rules = { ...QUICK_RULES, minPlayers: 2, maxPlayers: 8 };

describe('boxCredits', () => {
  it('names the publisher, the designers and the year', () => {
    expect(boxCredits(fr, { box: { publisher: 'Magilano', designers: ['Alexander Bernhardt'], year: 2015 } })).toBe(
      'Magilano · Alexander Bernhardt · 2015'
    );
  });

  it('names the publisher alone when the box gives nothing else', () => {
    expect(boxCredits(fr, { box: { publisher: 'Magilano' } })).toBe('Magilano');
  });

  it('names nobody when the box gives nothing', () => {
    expect(boxCredits(fr, { box: {} })).toBeUndefined();
  });

  it('calls a public-domain game traditional, and says nothing of a game not checked', () => {
    expect(boxCredits(fr, { box: { traditional: true } })).toBe(fr.guide.traditional);
    expect(boxCredits(fr, {})).toBeUndefined();
  });
});

describe('boxTiles', () => {
  it('gives the players of the rules, then the time and the age of the box', () => {
    expect(boxTiles(fr, { rules, box: { playMinutes: { min: 30, max: 45 }, minAge: 8 } }).map((t) => t.value)).toEqual(['2–8', '30–45 min', '8+']);
  });

  it('leaves out what the box does not give', () => {
    expect(boxTiles(fr, { rules: { ...rules, minPlayers: 4, maxPlayers: 4 } }).map((t) => t.value)).toEqual(['4']);
  });
});
