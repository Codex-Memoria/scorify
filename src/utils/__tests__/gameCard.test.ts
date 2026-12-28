import { describe, expect, it } from '@jest/globals';
import { CATALOG_CATEGORIES } from '@/catalog/types';
import { catalogLead, gameBadge, gameCardLine, gameCategoryLabel, gameFacts } from '@/utils/gameCard';
import de from '@/i18n/de';
import fr from '@/i18n/fr';
import nl from '@/i18n/nl';
import pt from '@/i18n/pt';
import { classic, themes } from '@/theme/themes';
import { templateBadge } from '@/utils/ruleLabels';

describe('gameCategoryLabel', () => {
  it('names the category, and leaves a game of one’s own without one', () => {
    expect(gameCategoryLabel(fr, 'cards')).toBe('Cartes');
    expect(gameCategoryLabel(fr, undefined)).toBeUndefined();
  });
});

describe('catalogLead', () => {
  it('says « Nouveau » before the category of a game not confirmed at a table', () => {
    expect(catalogLead(fr, { category: 'board', unconfirmed: true })).toBe('Nouveau · Plateau');
  });

  it('gives the category alone otherwise, and nothing without a game', () => {
    expect(catalogLead(fr, { category: 'board' })).toBe('Plateau');
    expect(catalogLead(fr, undefined)).toBeUndefined();
  });
});

describe('gameCardLine', () => {
  it('writes the category, the players, the time and the age on one line', () => {
    const facts = gameFacts(fr, { minPlayers: 2, maxPlayers: 8 }, { playMinutes: { min: 30, max: 30 }, minAge: 8 });

    expect(gameCardLine('Cartes', facts)).toBe('Cartes\xa0· 2–8\xa0joueurs\xa0· 30\xa0min\xa0· dès\xa08\xa0ans');
  });

  it('leaves out what the box does not give, and the category of a game of one’s own', () => {
    expect(gameCardLine(undefined, gameFacts(fr, { minPlayers: 2, maxPlayers: 2 }, undefined))).toBe('2\xa0joueurs');
  });

  it('keeps a lead that wraps as it is written, apart from the facts that never split', () => {
    const facts = gameFacts(fr, { minPlayers: 2, maxPlayers: 2 }, undefined);

    expect(gameCardLine('Fiche à compléter', facts)).toBe('Fiche à compléter\xa0· 2\xa0joueurs');
  });

  it('binds the dot of the incomplete sheet’s note too, and keeps its words free to wrap', () => {
    const facts = gameFacts(fr, { minPlayers: 2, maxPlayers: 2 }, undefined);

    expect(gameCardLine(fr.catalog.incomplete, facts)).toBe('Fiche à compléter\xa0· règles génériques\xa0· 2\xa0joueurs');
  });
});

describe('gameFacts', () => {
  it('shows the players, the time and the age, each read in words', () => {
    const facts = gameFacts(fr, { minPlayers: 3, maxPlayers: 7 }, { playMinutes: { min: 30, max: 30 }, minAge: 10 });

    expect(facts.map((f) => f.text)).toEqual(['3–7 joueurs', '30 min', 'dès 10 ans']);
    expect(facts.map((f) => f.a11y)).toEqual([fr.catalog.playersA11y(3, 7), fr.catalog.minutesA11y(30, 30), fr.catalog.ageA11y(10)]);
  });

  it('writes the age with its unit in the languages whose filter has one', () => {
    const ages = [de, nl, pt].map((dict) => gameFacts(dict, { minPlayers: 2, maxPlayers: 2 }, { minAge: 8 }).map((f) => f.text)[1]);

    expect(ages).toEqual(['ab 8 Jahren', 'vanaf 8 jaar', 'a partir dos 8 anos']);
  });

  it('shows only the players when the box is unknown', () => {
    expect(gameFacts(fr, { minPlayers: 2, maxPlayers: 2 }, undefined).map((f) => f.text)).toEqual(['2 joueurs']);
  });
});

describe('gameBadge', () => {
  it('writes the initials of the game in the text colour, on a tint of its category’s colour', () => {
    const badge = gameBadge(classic, { id: 'x', name: 'Mille Sabords', category: 'dice' });

    expect(badge).toMatchObject({ text: 'MS', fg: classic.colors.text });
    expect(badge.bg).toMatch(/^#[0-9A-F]{6}[0-9A-F]{2}$/);
  });

  it.each(Object.entries(themes))('gives each category its own tint in the %s theme', (_themeId, theme) => {
    const tints = CATALOG_CATEGORIES.map((category) => gameBadge(theme, { id: 'x', name: 'Skyjo', category }).bg);

    expect(new Set(tints).size).toBe(CATALOG_CATEGORIES.length);
  });

  it('badges a game of one’s own, which has no category, by its id', () => {
    const own = { id: 'own-game', name: 'Notre jeu' };

    expect(gameBadge(classic, { ...own, category: undefined })).toEqual(templateBadge(classic, own));
  });
});
