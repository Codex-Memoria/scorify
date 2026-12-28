import { describe, expect, it } from '@jest/globals';
import { compareGameStarts, comparePlayerNames, compareTemplateAdds, compareTemplatePlays } from '@/domain/game/order';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { Game, GameTemplate, Player } from '@/domain/game/types';
import { toGameId, toPlayerId, toTemplateId } from '@/domain/game/ids';

const player = (name: string): Player => ({ id: toPlayerId(name), name, avatar: 'superhero', createdAt: 0 });
const template = (name: string, createdAt = 0): GameTemplate => ({ ...QUICK_RULES, id: toTemplateId(name), name, createdAt });
const game = (id: string, startedAt: number): Game => ({
  id: toGameId(id),
  templateId: null,
  name: id,
  rulesSnapshot: QUICK_RULES,
  participants: [],
  rounds: [],
  status: 'running',
  startedAt,
});

describe('orders', () => {
  it('lists players by name in the user’s alphabet, accents included', () => {
    expect(
      ['Zoé', 'Émile', 'Ana']
        .map(player)
        .sort(comparePlayerNames)
        .map((p) => p.name)
    ).toEqual(['Ana', 'Émile', 'Zoé']);
  });

  it('keeps saved games in the order they were added', () => {
    expect([template('Uno', 2), template('Skyjo', 1)].sort(compareTemplateAdds).map((t) => t.name)).toEqual(['Skyjo', 'Uno']);
  });

  it('lists saved games by plays, then by name on a tie', () => {
    const plays = [
      { template: template('Uno'), plays: 2 },
      { template: template('Belote'), plays: 5 },
      { template: template('Azul'), plays: 2 },
    ];
    expect(plays.sort(compareTemplatePlays).map((p) => p.template.name)).toEqual(['Belote', 'Azul', 'Uno']);
  });

  it('lists games by start, the latest first', () => {
    expect([game('old', 1), game('new', 3)].sort(compareGameStarts).map((g) => g.id)).toEqual(['new', 'old']);
  });
});
