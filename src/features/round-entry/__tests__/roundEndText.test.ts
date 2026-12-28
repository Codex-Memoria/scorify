import { describe, expect, it } from '@jest/globals';
import { finalRoundText, roundConfirmText, roundEndAnnouncement, roundEndText } from '@/features/round-entry/utils/roundEndText';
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
  it('says who crosses the target, the verb agreeing with them', () => {
    expect(roundEndText(fr, { reason: 'target', who: ['Ana'], target: 100 })).toBe('Ana franchit 100\u00A0: la partie se termine à la validation.');
    expect(roundEndText(fr, { reason: 'target', who: ['Ana', 'Ben'], target: 100 })).toBe(
      'Ana et Ben franchissent 100\u00A0: la partie se termine à la validation.'
    );
  });

  it('says the last round ends the game', () => {
    expect(roundEndText(fr, { reason: 'last' })).toBe(fr.roundWords.round.lastRound);
  });

  it('names the winner and their total', () => {
    const outcome = { names: ['Ana'], total: 120 };
    expect(roundEndText(fr, { reason: 'target', who: ['Ana', 'Ben'], target: 100, outcome })).toBe(
      'Ana et Ben franchissent 100\u00A0: Ana gagne avec 120.'
    );
    expect(roundEndText(fr, { reason: 'last', outcome })).toBe('Dernier tour\u00A0: Ana gagne avec 120.');
  });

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

  it('says a team won, however the target was reached, in the style of the verdict', () => {
    expect(roundEndText(fr, { reason: 'target', who: ['Ana'], target: 100, outcome })).toBe('Ana franchit 100. Victoire : Les Bleus avec 120.');
    expect(roundEndText(fr, { reason: 'last', outcome })).toBe('Dernier tour. Victoire : Les Bleus avec 120.');
  });

  it('says the verdict alone for a team', () => {
    expect(roundConfirmText(fr, { reason: 'last', outcome })).toBe('Victoire : Les Bleus avec 120.');
  });

  it('says who reached the target and who plays the last turn when a team is among them', () => {
    const score = fr.format.score(6000);

    expect(finalRoundText(fr, { by: 'Les Bleus', target: 6000, players: ['Ana', 'Les Rouges'], team: true })).toBe(
      `Les Bleus, objectif ${score} atteint. Dernier tour : Ana et Les Rouges.`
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

describe('roundConfirmText', () => {
  const target = { reason: 'target' as const, who: ['Ana', 'Ben'], target: 100 };

  it('says the verdict alone: the winner and the total', () => {
    expect(roundConfirmText(fr, { ...target, outcome: { names: ['Ana'], total: 120 } })).toBe('Ana gagne avec 120.');
  });

  it('says the seats tied at the top win together, without a total', () => {
    expect(roundConfirmText(fr, { ...target, outcome: { names: ['Ana', 'Ben'], total: 120 } })).toBe('Ana et Ben gagnent ensemble.');
  });

  it('says the same verdict at the last round, the cause being the banner’s', () => {
    expect(roundConfirmText(fr, { reason: 'last', outcome: { names: ['Ben'], total: 30 } })).toBe('Ben gagne avec 30.');
  });

  it('says nothing while the winner is not known, the title and the buttons saying the rest', () => {
    expect(roundConfirmText(fr, target)).toBe('');
    expect(roundConfirmText(fr, { reason: 'last' })).toBe('');
  });

  it('does not repeat the banner: nothing of the cause, no colon', () => {
    const end = { ...target, outcome: { names: ['Ana'], total: 120 } };

    expect(roundConfirmText(fr, end)).not.toContain('franchi');
    expect(roundConfirmText(fr, end)).not.toContain(' :');
    expect(roundEndText(fr, end)).toContain('franchissent');
  });
});

describe.each(DICTIONARIES)('%s confirmation sentence', (_locale, tr) => {
  it('names the winner and holds the formatted total, in every language', () => {
    const text = roundConfirmText(tr, { reason: 'target', who: ['Ana'], target: 100, outcome: { names: ['Ana'], total: 1234 } });

    expect(text).toContain('Ana');
    expect(text).toContain(tr.format.score(1234));
  });
});

describe('roundEndAnnouncement', () => {
  it('does not change with the total typed, so the banner is announced once', () => {
    const end = (total: number) => ({ reason: 'target' as const, who: ['Ana'], target: 100, outcome: { names: ['Ana'], total } });
    expect(roundEndAnnouncement(fr, end(120))).toBe(roundEndAnnouncement(fr, end(1200)));
    expect(roundEndAnnouncement(fr, end(120))).toBe('Ana franchit 100\u00A0: la partie se termine à la validation.');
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

describe('the sentences of a target that gives a last turn', () => {
  it('says who reached the target and who plays the last turn, the verb agreeing with them', () => {
    const score = fr.format.score(6000);

    expect(finalRoundText(fr, { by: 'Camille', target: 6000, players: ['Ana'] })).toBe(`Camille franchit ${score}\u00A0: Ana joue un dernier tour.`);
    expect(finalRoundText(fr, { by: 'Camille', target: 6000, players: ['Ana', 'Ben'] })).toBe(
      `Camille franchit ${score}\u00A0: Ana et Ben jouent un dernier tour.`
    );
  });

  it('says the game stops on the spot', () => {
    expect(roundEndText(fr, { reason: 'target', who: ['Ana'], target: 100, immediate: true })).toBe(
      'Ana franchit 100\u00A0: la partie s\u2019arr\u00EAte, les joueurs suivants ne jouent pas.'
    );
  });

  describe.each(DICTIONARIES)('in %s', (_locale, tr) => {
    it('holds the target once, so the banner can set it apart, and names whoever reached it and whoever plays', () => {
      const text = tr.roundWords.round.finalRound('Camille', '\u0001', 'Ana', false);

      expect(text.split('\u0001')).toHaveLength(2);
      expect(text).toContain('Camille');
      expect(text).toContain('Ana');
      expect(tr.roundWords.round.finalRound('Camille', '\u0001', 'Ana', true)).not.toBe(text);
    });

    it('says the game stops on the spot', () => {
      expect(tr.round.endsNow).not.toBe(tr.round.endsOnValidate);
    });
  });
});
