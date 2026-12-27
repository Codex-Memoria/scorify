import { describe, expect, it } from '@jest/globals';
import type { Dict } from '@/i18n';
import de from '@/i18n/de';
import en from '@/i18n/en';
import es from '@/i18n/es';
import fr from '@/i18n/fr';
import itDict from '@/i18n/it';
import nl from '@/i18n/nl';
import pl from '@/i18n/pl';
import pt from '@/i18n/pt';

const dicts = { fr, en, de, es, it: itDict, pt, nl, pl };

/** What a dictionary writes for two inputs on either side of a branch, as the first and the second. */
type Pair = readonly [first: string, second: string];

/** A family of texts that branch on a count, a range, an empty value or an optional limit, with its French and English spelled out. */
type Family = readonly [name: string, texts: (tr: Dict) => Pair, french: Pair, english: Pair];

const FAMILIES: readonly Family[] = [
  [
    'the flagged-score fix, by count',
    (tr) => [tr.round.fixScore(1), tr.round.fixScore(2)],
    ['Corrige le score signalé', 'Corrige les scores signalés'],
    ['Fix the flagged score', 'Fix the flagged scores'],
  ],
  [
    'the winner title, by count',
    (tr) => [tr.end.winnerTitle('Ana', 1), tr.end.winnerTitle('Ana & Bo', 2)],
    ['Ana gagne la partie\u202f!', 'Ana & Bo gagnent la partie\u202f!'],
    ['Ana wins the game!', 'Ana & Bo win the game!'],
  ],
  [
    'the last round announcement, by count of players',
    (tr) => [tr.roundWords.round.finalRound('Ana', '50', 'Bo', false), tr.roundWords.round.finalRound('Ana', '50', 'Bo & Cy', true)],
    ['Ana franchit 50\u00a0: Bo joue un dernier tour.', 'Ana franchit 50\u00a0: Bo & Cy jouent un dernier tour.'],
    ['Ana passes 50: Bo plays one last turn.', 'Ana passes 50: Bo & Cy play one last turn.'],
  ],
  [
    'the players range of a rule, by equal bounds',
    (tr) => [tr.rules.playersRange(2, 2), tr.rules.playersRange(2, 4)],
    ['2 joueurs', '2–4 joueurs'],
    ['2 players', '2–4 players'],
  ],
  [
    'the players range read aloud, by equal bounds',
    (tr) => [tr.catalog.playersA11y(2, 2), tr.catalog.playersA11y(2, 4)],
    ['2 joueurs', '2 à 4 joueurs'],
    ['2 players', '2 to 4 players'],
  ],
  [
    'the length range read aloud, by equal bounds',
    (tr) => [tr.catalog.minutesA11y(30, 30), tr.catalog.minutesA11y(30, 60)],
    ['30 minutes', '30 à 60 minutes'],
    ['30 minutes', '30 to 60 minutes'],
  ],
  [
    'the length range of a guide, by equal bounds',
    (tr) => [tr.guide.minutes(30, 30), tr.guide.minutes(30, 60)],
    ['30 min', '30–60 min'],
    ['30 min', '30–60 min'],
  ],
  [
    'the title of deleting a game, by empty name',
    (tr) => [tr.template.deleteTitle(''), tr.template.deleteTitle('Azul')],
    ['Supprimer ce jeu\u202f?', 'Supprimer Azul\u202f?'],
    ['Delete this game?', 'Delete Azul?'],
  ],
  [
    'the filters button, by number of filters',
    (tr) => [tr.filters.button(0), tr.filters.button(2)],
    ['Filtres', 'Filtres · 2'],
    ['Filters', 'Filters · 2'],
  ],
  [
    'the filters button read aloud, by number of filters',
    (tr) => [tr.filters.buttonA11y(0), tr.filters.buttonA11y(2)],
    ['Filtres', 'Filtres, 2 actifs'],
    ['Filters', 'Filters, 2 active'],
  ],
  [
    'the error log subtitle, by number of errors',
    (tr) => [tr.errorLog.sub(0), tr.errorLog.sub(2)],
    ['Aucune erreur enregistrée', '2 erreurs enregistrées · partager'],
    ['No errors recorded', '2 errors recorded · share'],
  ],
  ['the tarot margin, by zero', (tr) => [tr.tarot.made(0), tr.tarot.made(3)], ['Fait tout juste', 'Fait de 3'], ['Made exactly', 'Made by 3']],
  [
    'the Mille Bornes summary, by coups fourrés',
    (tr) => [tr.milleBornes.summary(2, 0), tr.milleBornes.summary(2, 1)],
    ['2 bottes', '2 bottes, dont 1 coup fourré'],
    ['2 safeties', '2 safeties, 1 coup fourré'],
  ],
  [
    'the round counter, by limit',
    (tr) => [tr.roundWords.round.progress(3), tr.roundWords.round.progress(3, 5)],
    ['Tour 3 / ∞', 'Tour 3 / 5'],
    ['Round 3 / ∞', 'Round 3 / 5'],
  ],
  [
    'the round counter read aloud, by limit',
    (tr) => [tr.roundWords.round.progressA11y(3), tr.roundWords.round.progressA11y(3, 5)],
    ['3 tours joués, sans limite', '3 tours joués sur 5'],
    ['3 rounds played, no limit', '3 rounds played of 5'],
  ],
  [
    'the darts rules, by visit limit',
    (tr) => [tr.darts.rules(501, ['x'], { nth: 1, of: undefined }), tr.darts.rules(501, ['x'], { nth: 1, of: 3 })],
    ['501 · x · volée 1', '501 · x · volée 1/3'],
    ['501 · x · visit 1', '501 · x · visit 1/3'],
  ],
  [
    'the darts rules read aloud, by visit limit',
    (tr) => [tr.darts.rulesA11y(501, ['x'], { nth: 1, of: undefined }), tr.darts.rulesA11y(501, ['x'], { nth: 1, of: 3 })],
    ['501, x, volée 1', '501, x, volée 1 sur 3'],
    ['501, x, visit 1', '501, x, visit 1 of 3'],
  ],
];

describe.each(FAMILIES)('%s', (_name, texts, french, english) => {
  it('reads in French as written', () => {
    expect(texts(fr)).toEqual(french);
  });

  it('reads in English as written', () => {
    expect(texts(en)).toEqual(english);
  });

  it.each(Object.entries(dicts))('changes with the input in %s', (_locale, tr) => {
    const [first, second] = texts(tr);

    expect(first).not.toBe(second);
  });
});

describe('texts that branch in some languages only', () => {
  it.each([
    [1, '1re'],
    [2, '2e'],
  ] as const)('writes the rank %i of a dart in French as %s', (rank, written) => {
    expect(fr.darts.nth(rank)).toBe(written);
  });

  it.each([
    [1, '1st'],
    [2, '2nd'],
    [3, '3rd'],
    [4, '4th'],
  ] as const)('writes the rank %i of a dart in English as %s', (rank, written) => {
    expect(en.darts.nth(rank)).toBe(written);
  });

  it.each([
    [
      'the reason of a game ended by rounds',
      [fr.roundWords.round.reason(1), fr.roundWords.round.reason(2)],
      ['Fin détectée · 1 tour joué', 'Fin détectée · 2 tours joués'],
    ],
    ['the title of a round detail', [fr.roundWords.round.detail(1), fr.roundWords.round.detail(2)], ['Détail du tour', 'Détail des 2 tours']],
    [
      'the cleared columns of Skyjo',
      [fr.skyjo.cleared(1), fr.skyjo.cleared(2)],
      ['1 colonne de trois cartes identiques\u00a0: retirée du total.', '2 colonnes de trois cartes identiques\u00a0: retirées du total.'],
    ],
  ] as const)('writes %s by count in French', (_name, written, expected) => {
    expect(written).toEqual(expected);
  });

  it.each([
    ['the unreadable entries of the error log in German', [de.errorLog.unreadable(1), de.errorLog.unreadable(2)]],
    ['the missing totals of a final score in German', [de.finalScore.left(1), de.finalScore.left(2)]],
    ['the question about deleting games in progress in Italian', [itDict.history.deleteBody(1), itDict.history.deleteBody(2)]],
  ] as const)('agrees %s with the count', (_name, [one, many]) => {
    expect(one).not.toBe(many);
  });
});
