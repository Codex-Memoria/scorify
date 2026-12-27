import { describe, expect, it } from '@jest/globals';
import de from '@/i18n/de';
import en from '@/i18n/en';
import es from '@/i18n/es';
import fr from '@/i18n/fr';
import it_ from '@/i18n/it';
import nl from '@/i18n/nl';
import pl from '@/i18n/pl';
import pt from '@/i18n/pt';

/** The tour's last bubble opens on the choice about the player: at the largest text size, only its first lines are in sight. */
const DICTIONARIES = { fr, en, de, es, it: it_, nl, pl, pt };

describe('the last bubble of the tour', () => {
  it.each(Object.entries(DICTIONARIES))('in %s names the player to keep before the players of the trial game', (_locale, tr) => {
    const text = tr.tour.steps.allDone('Alpha', 'Bravo', 'Charlie', 'Zulu');

    expect(text).toContain('Zulu');
    expect(text.indexOf('Zulu')).toBeLessThan(text.indexOf('Alpha'));
  });
});
