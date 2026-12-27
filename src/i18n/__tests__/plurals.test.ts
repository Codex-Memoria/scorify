import { describe, expect, it } from '@jest/globals';
import { formatList } from '@/lib/format';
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

describe.each(Object.entries(dicts))('%s', (_locale, tr) => {
  // Whether one and many differ depends on the word (German « 1 Spieler, 5 Spieler »), so only
  // the number is checked here; Polish, with three forms, is checked word by word below.
  it('counts show the number', () => {
    for (const count of [0, 1, 2, 5, 12, 22]) expect(tr.common.players(count)).toContain(String(count));
  });

  it('counts write large numbers as the language groups them', () => {
    expect(tr.common.players(1500)).toContain(tr.format.score(1500));
  });

  it('lists names with its own word for « and »', () => {
    expect(formatList(['A', 'B', 'C'], tr.round.and)).toBe(`A, B${tr.round.and}C`);
  });
});

describe('Polish plurals', () => {
  it('use the one / few / many forms', () => {
    expect([1, 2, 4, 5, 12, 14, 22, 25].map(pl.common.players)).toEqual([
      '1 gracz',
      '2 gracze',
      '4 gracze',
      '5 graczy',
      '12 graczy',
      '14 graczy',
      '22 gracze',
      '25 graczy',
    ]);
  });
});

describe('the points unit', () => {
  it('is written in the singular for one point or none, in the plural above', () => {
    expect([fr.common.points(3), fr.common.points(1), fr.common.points(0)]).toEqual(['3 pts', '1 pt', '0 pt']);
  });
});

describe('the history header with filters', () => {
  it('says how many finished games are kept out of how many', () => {
    expect(fr.history.finishedCountOf(4, 18)).toBe('4 parties terminées sur 18');
    expect(fr.history.finishedCountOf(1, 18)).toBe('1 partie terminée sur 18');
    expect(en.history.finishedCountOf(4, 18)).toBe('4 of 18 finished games');
    expect(pl.history.finishedCountOf(4, 1)).toBe('4 z 1 ukończonej partii');
    expect(pl.history.finishedCountOf(4, 18)).toBe('4 z 18 ukończonych partii');
  });

  it('shows both numbers in every language', () => {
    for (const tr of Object.values(dicts)) expect(tr.history.finishedCountOf(4, 18)).toMatch(/4.*18/);
  });
});

describe('the question asked before deleting games in progress', () => {
  it('agrees with the number of games, in the singular for one', () => {
    expect([1, 2].map(fr.history.deleteTitle)).toEqual(['Supprimer 1 partie en cours\u202f?', 'Supprimer 2 parties en cours\u202f?']);
    expect([1, 2].map(fr.history.deleteBody)).toEqual(['Ses tours seront perdus.', 'Leurs tours seront perdus.']);
    expect([1, 2].map(en.history.deleteTitle)).toEqual(['Delete 1 game in progress?', 'Delete 2 games in progress?']);
    expect([1, 2].map(en.history.deleteBody)).toEqual(['Its rounds will be lost.', 'Their rounds will be lost.']);
  });

  it('uses the one / few / many forms in Polish', () => {
    expect([1, 2, 5, 22].map(pl.history.deleteTitle)).toEqual([
      'Usunąć 1 partię w toku?',
      'Usunąć 2 partie w toku?',
      'Usunąć 5 partii w toku?',
      'Usunąć 22 partie w toku?',
    ]);
    expect([1, 2].map(pl.history.deleteBody)).toEqual(['Jej rundy zostaną utracone.', 'Ich rundy zostaną utracone.']);
  });

  it('shows the number of games in every language, on the button and in the question', () => {
    for (const tr of Object.values(dicts)) {
      expect(tr.history.deleteSelected(5)).toContain('5');
      expect(tr.history.deleteTitle(5)).toContain('5');
    }
  });
});

describe('title texts', () => {
  const counts = [1, 2, 5, 22];

  it('agree with their count', () => {
    expect(counts.map((count) => fr.titles.texts.hotStreak('Ana', count))).toEqual([
      'Ana gagne 1 tour d’affilée.',
      'Ana gagne 2 tours d’affilée.',
      'Ana gagne 5 tours d’affilée.',
      'Ana gagne 22 tours d’affilée.',
    ]);
    expect(counts.map((count) => en.titles.texts.blank('Bo', count))).toEqual([
      'Bo scored nothing in 1 round. Just treading water.',
      'Bo scored nothing in 2 rounds. Just treading water.',
      'Bo scored nothing in 5 rounds. Just treading water.',
      'Bo scored nothing in 22 rounds. Just treading water.',
    ]);
    expect(counts.map((count) => pl.titles.texts.hotStreak('Bo', count))).toEqual([
      'Bo: 1 wygrana runda z rzędu.',
      'Bo: 2 wygrane rundy z rzędu.',
      'Bo: 5 wygranych rund z rzędu.',
      'Bo: 22 wygrane rundy z rzędu.',
    ]);
    expect(counts.map((count) => pl.titles.texts.blank('Bo', count))).toEqual([
      'Bo: zero punktów w 1 rundzie. Dreptanie w miejscu.',
      'Bo: zero punktów w 2 rundach. Dreptanie w miejscu.',
      'Bo: zero punktów w 5 rundach. Dreptanie w miejscu.',
      'Bo: zero punktów w 22 rundach. Dreptanie w miejscu.',
    ]);
  });

  it('count sets, cards and points in every label that shows them', () => {
    expect(en.match.sideA11y('Ana', 1, 1)).toBe('Ana, 1 game, 1 point');
    expect(en.uno.handSummary(2, 1)).toBe('2 cards · 1 point in hand');
    expect(pl.match.lengthSets(3)).toBe('3 sety');
    expect(pl.match.sideA11y('Ana', 2, 5)).toBe('Ana, 2 sety, 5 punktów');
  });

  it('write ranks and scores the way the language does', () => {
    expect(en.titles.texts.podiumRegular('Bo', 22)).toBe('Bo made the podium for the 22nd time in a row. A step is reserved.');
    expect(de.titles.texts.bestRound('Bo', 1500)).toBe('Bo spielt die beste Runde: 1.500. Hut ab!');
  });
});

describe('the points abbreviation', () => {
  const textsOf = (tr: Dict, counts: readonly number[]) => ({
    ahead: counts.map(tr.game.ahead),
    behind: counts.map(tr.game.behind),
    chipEndAt: counts.map(tr.rules.chipEndAt),
    chipRoundTotal: counts.map(tr.rules.chipRoundTotal),
    unoPoints: counts.map(tr.uno.points),
    teamPoints: counts.map(tr.manille.teamPoints),
    alertSuffix: counts.map(tr.game.alertSuffix),
  });

  it.each([
    [
      'French',
      fr,
      [1, 2],
      {
        ahead: ['1 pt d’avance', '2 pts d’avance'],
        behind: ['1 pt derrière', '2 pts derrière'],
        chipEndAt: ['Fin à 1 pt', 'Fin à 2 pts'],
        chipRoundTotal: ['1 pt par manche', '2 pts par manche'],
        unoPoints: ['1 pt', '2 pts'],
        teamPoints: ['1 pt', '2 pts'],
        alertSuffix: [' pt de l’objectif.', ' pts de l’objectif.'],
      },
    ],
    [
      'English',
      en,
      [1, 2],
      {
        ahead: ['1 pt ahead', '2 pts ahead'],
        behind: ['1 pt behind', '2 pts behind'],
        chipEndAt: ['Ends at 1 pt', 'Ends at 2 pts'],
        chipRoundTotal: ['1 pt per round', '2 pts per round'],
        unoPoints: ['1 pt', '2 pts'],
        teamPoints: ['1 pt', '2 pts'],
        alertSuffix: [' pt from the target.', ' pts from the target.'],
      },
    ],
    [
      'Spanish',
      es,
      [1, 2],
      {
        ahead: ['1 pt de ventaja', '2 pts de ventaja'],
        behind: ['a 1 pt', 'a 2 pts'],
        chipEndAt: ['Termina en 1 pt', 'Termina en 2 pts'],
        chipRoundTotal: ['1 pt por ronda', '2 pts por ronda'],
        unoPoints: ['1 pt', '2 pts'],
        teamPoints: ['1 pt', '2 pts'],
        alertSuffix: [' pt para el objetivo.', ' pts para el objetivo.'],
      },
    ],
    [
      'Portuguese',
      pt,
      [1, 2],
      {
        ahead: ['1 pt de vantagem', '2 pts de vantagem'],
        behind: ['a 1 pt', 'a 2 pts'],
        chipEndAt: ['Acaba aos 1 pt', 'Acaba aos 2 pts'],
        chipRoundTotal: ['1 pt por ronda', '2 pts por ronda'],
        unoPoints: ['1 pt', '2 pts'],
        teamPoints: ['1 pt', '2 pts'],
        alertSuffix: [' pt do objetivo.', ' pts do objetivo.'],
      },
    ],
    [
      'Dutch',
      nl,
      [1, 2],
      {
        ahead: ['1 pt voor', '2 ptn voor'],
        behind: ['1 pt achter', '2 ptn achter'],
        chipEndAt: ['Eindigt bij 1 pt', 'Eindigt bij 2 ptn'],
        chipRoundTotal: ['1 pt per ronde', '2 ptn per ronde'],
        unoPoints: ['1 pt', '2 ptn'],
        teamPoints: ['1 pt', '2 ptn'],
        alertSuffix: [' pt van het doel.', ' ptn van het doel.'],
      },
    ],
    [
      'German',
      de,
      [1, 2],
      {
        ahead: ['1 Pkt. Vorsprung', '2 Pkt. Vorsprung'],
        behind: ['1 Pkt. zurück', '2 Pkt. zurück'],
        chipEndAt: ['Endet bei 1 Pkt.', 'Endet bei 2 Pkt.'],
        chipRoundTotal: ['1 Pkt. pro Runde', '2 Pkt. pro Runde'],
        unoPoints: ['1 Pkt.', '2 Pkt.'],
        teamPoints: ['1 Pkt.', '2 Pkt.'],
        alertSuffix: [' Pkt. vom Ziel entfernt.', ' Pkt. vom Ziel entfernt.'],
      },
    ],
    [
      'Polish',
      pl,
      [1, 2, 5],
      {
        ahead: ['1 pkt przewagi', '2 pkt przewagi', '5 pkt przewagi'],
        behind: ['1 pkt straty', '2 pkt straty', '5 pkt straty'],
        chipEndAt: ['Koniec przy 1 pkt', 'Koniec przy 2 pkt', 'Koniec przy 5 pkt'],
        chipRoundTotal: ['1 pkt na rundę', '2 pkt na rundę', '5 pkt na rundę'],
        unoPoints: ['1 pkt', '2 pkt', '5 pkt'],
        teamPoints: ['1 pkt', '2 pkt', '5 pkt'],
        alertSuffix: [' pkt do celu.', ' pkt do celu.', ' pkt do celu.'],
      },
    ],
    [
      'Italian',
      itDict,
      [1, 2],
      {
        ahead: ['1 pt di vantaggio', '2 pt di vantaggio'],
        behind: ['a 1 pt', 'a 2 pt'],
        chipEndAt: ['Fine a 1 pt', 'Fine a 2 pt'],
        chipRoundTotal: ['1 pt per turno', '2 pt per turno'],
        unoPoints: ['1 pt', '2 pt'],
        teamPoints: ['1 pt', '2 pt'],
        alertSuffix: [' pt all’obiettivo.', ' pt all’obiettivo.'],
      },
    ],
  ] as const)('writes the points texts of %s for each count', (_language, tr, counts, expected) => {
    expect(textsOf(tr, counts)).toEqual(expected);
  });

  it('follows each language for zero', () => {
    expect(fr.game.behind(0)).toBe('0 pt derrière');
    expect(en.game.behind(0)).toBe('0 pts behind');
  });

  it('counts by the absolute value', () => {
    expect(fr.game.behind(-1)).toBe('−1 pt derrière');
    expect(fr.game.behind(-2)).toBe('−2 pts derrière');
    expect(en.game.behind(-1)).toBe('−1 pt behind');
    expect(nl.game.behind(-2)).toBe('−2 ptn achter');
  });

  it('spells the word out for the screen reader', () => {
    expect([1, 2].map(fr.game.alertSuffixA11y)).toEqual([' point de l’objectif.', ' points de l’objectif.']);
    expect([1, 2].map(en.game.alertSuffixA11y)).toEqual([' point from the target.', ' points from the target.']);
    expect([1, 2].map(de.game.alertSuffixA11y)).toEqual([' Punkt vom Ziel entfernt.', ' Punkte vom Ziel entfernt.']);
    expect([1, 2, 5].map(pl.game.alertSuffixA11y)).toEqual([' punkt do celu.', ' punkty do celu.', ' punktów do celu.']);
    expect([1, 2].map(itDict.game.alertSuffixA11y)).toEqual([' punto all’obiettivo.', ' punti all’obiettivo.']);
    expect([1, 2].map(es.game.alertSuffixA11y)).toEqual([' punto para el objetivo.', ' puntos para el objetivo.']);
    expect([1, 2].map(pt.game.alertSuffixA11y)).toEqual([' ponto do objetivo.', ' pontos do objetivo.']);
    expect([1, 2].map(nl.game.alertSuffixA11y)).toEqual([' punt van het doel.', ' punten van het doel.']);
  });

  it('spells the word out and agrees in the spoken points of a Yams box', () => {
    expect([1, 25].map((points) => fr.yams.pointsFor(points, 'Brelan'))).toEqual(['1 point pour Brelan', '25 points pour Brelan']);
    expect([1, 25].map((points) => en.yams.pointsFor(points, 'Three'))).toEqual(['1 point for Three', '25 points for Three']);
    expect([1, 25].map((points) => es.yams.pointsFor(points, 'Trío'))).toEqual(['1 punto para Trío', '25 puntos para Trío']);
    expect([1, 25].map((points) => pt.yams.pointsFor(points, 'Trio'))).toEqual(['1 ponto para Trio', '25 pontos para Trio']);
    expect([1, 25].map((points) => nl.yams.pointsFor(points, 'Drie'))).toEqual(['1 punt voor Drie', '25 punten voor Drie']);
    expect([1, 25].map((points) => de.yams.pointsFor(points, 'Dreier'))).toEqual(['1 Punkt für Dreier', '25 Punkte für Dreier']);
    expect([1, 25].map((points) => itDict.yams.pointsFor(points, 'Tris'))).toEqual(['1 punto per Tris', '25 punti per Tris']);
  });

  it('spells the word out in the Polish labels read aloud', () => {
    expect([1, 2, 5].map((points) => pl.yams.pointsFor(points, 'Trójki'))).toEqual([
      '1 punkt za Trójki',
      '2 punkty za Trójki',
      '5 punktów za Trójki',
    ]);
    expect(pl.yams.playerLabel('Ana', 5, 'gra')).toBe('Ana, 5 punktów, gra');
    expect(pl.uno.handSummary(2, 1)).toBe('2 karty · 1 punkt w ręce');
  });
});

describe('round highlights', () => {
  it('agree with their count', () => {
    expect(en.roundHighlights.gapClosed[0]?.('Bo', 1)).toBe('Bo closes in: only 1 point behind!');
    expect(pl.roundHighlights.roundStreak[0]?.('Bo', 5)).toBe('Bo: 5 wygranych rund z rzędu!');
    expect(pl.roundHighlights.bigClimb[0]?.('Bo', 5)).toBe('Bo: awans o 5 miejsc!');
  });

  it('sign a loss once', () => {
    expect(en.roundHighlights.reverseRound.map((text) => text('Bo', 2))).toEqual(['Bo shifts into reverse: −2.', 'Bo goes backwards by 2.']);
  });
});
