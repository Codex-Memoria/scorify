import { describe, expect, it } from '@jest/globals';
import { YAMS_BOXES } from '@/domain/rulesets/yams/yams';
import de from '@/i18n/de';
import en from '@/i18n/en';
import es from '@/i18n/es';
import fr from '@/i18n/fr';
import it_ from '@/i18n/it';
import nl from '@/i18n/nl';
import pl from '@/i18n/pl';
import pt from '@/i18n/pt';

const rows: readonly string[] = [...YAMS_BOXES, 'subtotal', 'bonus'];

describe('yams short row labels', () => {
  // The dictionaries cannot import the domain: a misspelt row would silently keep its long label.
  it.each(Object.entries({ fr, en, de, es, it: it_, nl, pl, pt }))('names rows of the sheet only, in %s', (_, dict) => {
    expect(Object.keys(dict.yams.narrowLabels).filter((row) => !rows.includes(row))).toEqual([]);
  });
});
