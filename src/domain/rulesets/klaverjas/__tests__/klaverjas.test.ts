import { describe, expect, it } from '@jest/globals';
import type { KlaverjasDeal } from '@/domain/rulesets/klaverjas/klaverjas';
import { klaverjasScore } from '@/domain/rulesets/klaverjas/klaverjas';

const deal = (over: Partial<KlaverjasDeal> = {}): KlaverjasDeal => ({
  makerPoints: 100,
  roem: { maker: 0, defense: 0 },
  pit: 'none',
  kraak: 'none',
  ...over,
});

describe('klaverjasScore', () => {
  it.each([
    ['gives each side its points and roem when the trump makers win', {}, [100, 62, true]],
    ['counts the roem in who wins', { makerPoints: 70, roem: { maker: 50, defense: 20 } }, [120, 112, true]],
    ['gives the defence everything when the trump makers fail', { makerPoints: 80, roem: { maker: 20, defense: 50 } }, [0, 232, false]],
    ['fails the trump makers on a tie', { makerPoints: 81 }, [0, 162, false]],
    ['adds 100 for a pit of the trump makers', { pit: 'maker', roem: { maker: 20, defense: 0 } }, [282, 0, true]],
    ['gives the defence that takes every trick no more than its win', { pit: 'defense', roem: { maker: 20, defense: 50 } }, [0, 212, false]],
    ['gives the winner of a kraakt deal everything, doubled', { kraak: 'kraak' }, [324, 0, true]],
    ['gives the defence everything, four times, on a herkraak lost', { makerPoints: 60, kraak: 'herkraak' }, [0, 648, false]],
    ['lets a tie go against the defence that doubled last', { makerPoints: 81, kraak: 'kraak' }, [324, 0, true]],
    ['lets a tie go against the trump makers who doubled last', { makerPoints: 81, kraak: 'herkraak' }, [0, 648, false]],
    ['lets a tie go against the defence on a superkraak, eight times', { makerPoints: 81, kraak: 'superkraak' }, [1296, 0, true]],
  ] as const)('%s', (_rule, over, [maker, defense, made]) => {
    expect(klaverjasScore(deal(over))).toEqual({ maker, defense, made });
  });

  it.each([
    ['gives the defence 100 for its pit', { defensePit: true }, { pit: 'defense' }, 262],
    [
      'keeps the roem of a kraakt deal out of the doubling',
      { kraakMultipliesRoem: false },
      { makerPoints: 60, roem: { maker: 20, defense: 50 }, kraak: 'kraak' },
      394,
    ],
  ] as const)('%s, by variant', (_rule, variants, over, defense) => {
    expect(klaverjasScore(deal(over), variants).defense).toBe(defense);
  });
});
