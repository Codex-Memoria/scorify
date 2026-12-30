import { describe, expect, it } from '@jest/globals';
import { awardableTitles, STANDING_TITLES } from '@/domain/awards/awardableTitles';
import type { TitleId } from '@/domain/awards/titleCatalog';
import { TITLES } from '@/domain/awards/titleCatalog';
import { QUICK_RULES } from '@/domain/game/scoring';
import { aGame } from '@/test/aGame';
import { aMolkkyGame, molkkyThrow } from '@/test/molkkyGame';

const WINS_RULES = { ...QUICK_RULES, calculator: 'wins' } as const;

describe('awardableTitles', () => {
  it('keeps out of a game counted in wins the title that reads a gap of points, and no other', () => {
    const kept = awardableTitles(aGame({ rules: WINS_RULES })).map(({ id }) => id);

    expect(kept).not.toContain('almost');
    expect(kept).toContain('lostFromSight');
    expect(kept).toHaveLength(TITLES.length - 1);
  });

  describe('for a Mölkky game', () => {
    const miss = molkkyThrow;
    const kept = (game: Parameters<typeof awardableTitles>[0]): TitleId[] => awardableTitles(game).map(({ id }) => id);

    it('keeps them out whatever the survivor holds, as the players out are reset to 0', () => {
      const withPoints = aMolkkyGame([molkkyThrow('a', 8), molkkyThrow('b', 5), miss('a'), miss('a'), miss('a')], ['a', 'b']);

      expect(kept(withPoints).filter((id) => STANDING_TITLES.has(id))).toEqual([]);
    });
  });
});
