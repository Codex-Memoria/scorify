import { describe, expect, it } from '@jest/globals';
import { catalogLead, gameBadge, gameFacts } from '@/utils/gameCard';
import de from '@/i18n/de';
import fr from '@/i18n/fr';
import nl from '@/i18n/nl';
import pt from '@/i18n/pt';
import { classic } from '@/theme/themes';
import { templateBadge } from '@/utils/ruleLabels';

describe('catalogLead', () => {
  it('gives the category alone otherwise, and nothing without a game', () => {
    expect(catalogLead(fr, { category: 'board' })).toBe('Plateau');
    expect(catalogLead(fr, undefined)).toBeUndefined();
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
});

describe('gameBadge', () => {
  it('badges a game of one’s own, which has no category, by its id', () => {
    const own = { id: 'own-game', name: 'Notre jeu' };

    expect(gameBadge(classic, { ...own, category: undefined })).toEqual(templateBadge(classic, own));
  });
});
