import { describe, expect, it } from '@jest/globals';
import fr from '@/i18n/fr';
import { roundWordingOf } from '@/utils/roundWording';

describe('roundWordingOf', () => {
  it('names the rounds of a game as rounds, their scores as bare figures', () => {
    const wording = roundWordingOf(fr, {});

    expect(wording.detail(3)).toBe(fr.roundWords.round.detail(3));
    expect(wording.title(2)).toBe('Tour 2');
    expect(wording.actionsA11y(2)).toBe(fr.roundWords.round.actionsA11y(2));
    expect(wording.cellA11y('Ana', 2, 30)).toBe(fr.roundWords.round.cellA11y('Ana', 2, '30'));
    expect(wording.scoreText(30)).toBeUndefined();
    expect(wording.removed(2)).toBe('Tour 2 supprimé');
  });

  it.each([
    ['petanque', 'Mène 2'],
    ['palet', 'Mène 2'],
    ['babyfoot', 'Match 2'],
    ['pingPong', 'Match 2'],
    ['perPoint', 'Tour 2'],
    ['darts', 'Tour 2'],
    ['tarot', 'Tour 2'],
  ] as const)('names the second round of a %s game « %s »', (calculator, title) => {
    expect(roundWordingOf(fr, { calculator }).title(2)).toBe(title);
  });

  it('names the one round of a finish order the order, whatever its number, and its scores ranking points', () => {
    const wording = roundWordingOf(fr, { calculator: 'finishOrder' });

    expect(wording.detail(1)).toBe('Détail du classement');
    expect(wording.title(1)).toBe('Classement');
    expect(wording.actionsA11y(1)).toBe('Modifier ou supprimer le classement');
    expect(wording.cellA11y('Ana', 1, 3)).toBe('Ana, 3 points de classement');
    expect(wording.scoreText(1)).toBe('1 point de classement');
    expect(wording.removed(1)).toBe('Classement supprimé');
  });
});
