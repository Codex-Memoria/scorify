import { describe, expect, it } from '@jest/globals';
import { compareTemplatePlays } from '@/domain/game/order';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { GameTemplate } from '@/domain/game/types';
import { toTemplateId } from '@/domain/game/ids';

const template = (name: string, createdAt = 0): GameTemplate => ({ ...QUICK_RULES, id: toTemplateId(name), name, createdAt });

describe('orders', () => {
  it('lists saved games by plays, then by name on a tie', () => {
    const plays = [
      { template: template('Uno'), plays: 2 },
      { template: template('Belote'), plays: 5 },
      { template: template('Azul'), plays: 2 },
    ];
    expect(plays.sort(compareTemplatePlays).map((p) => p.template.name)).toEqual(['Belote', 'Azul', 'Uno']);
  });
});
