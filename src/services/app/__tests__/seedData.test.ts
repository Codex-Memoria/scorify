import { describe, expect, it } from '@jest/globals';
import { getCatalogGame } from '@/catalog/entries';
import { decodeAll } from '@/domain/decode/reader';
import { decodeGame } from '@/domain/decode/decodeGame';
import { decodePlayer } from '@/domain/decode/decodePlayer';
import { decodeTemplate } from '@/domain/decode/decodeTemplate';
import { entrySheet } from '@/domain/game/entrySheet';
import { seedData } from '@/services/app/seedData';
import { required } from '@/test/required';

describe('demo data', () => {
  it('reads back as written: nothing refused, added or left behind', () => {
    const stored = JSON.parse(JSON.stringify(seedData(0))) as { games: unknown[]; templates: unknown[]; players: unknown[] };

    expect(decodeAll('games', stored.games, decodeGame)).toStrictEqual({ items: stored.games, refused: [] });
    expect(decodeAll('templates', stored.templates, decodeTemplate)).toStrictEqual({ items: stored.templates, refused: [] });
    expect(decodeAll('players', stored.players, decodePlayer)).toStrictEqual({ items: stored.players, refused: [] });
  });

  it('builds every template from a catalogue game, with its calculator', () => {
    for (const template of seedData(0).templates) {
      const entry = getCatalogGame(template.catalogId);

      expect(entry).toBeDefined();
      expect(template.calculator).toBe(entry?.rules.calculator);
    }
  });

  it('copies each template rules into the games played on it', () => {
    const { templates, games } = seedData(0);

    for (const game of games) {
      const template = templates.find((t) => t.id === game.templateId);

      expect(game.rulesSnapshot.calculator).toBe(template?.calculator);
    }
  });

  it('gives each game the catalogue entry of its template, as starting it does', () => {
    const { templates, games } = seedData(0);

    for (const game of games) {
      const template = templates.find((t) => t.id === game.templateId);

      expect(game.catalogId).toBe(required(template, `the template of ${game.id}`).catalogId);
    }
  });

  it('opens the Tarot deal sheet for a demo Tarot game', () => {
    const { templates, games } = seedData(0);
    const tarot = templates.find((t) => t.catalogId === 'tarot');
    const game = games.find((g) => g.templateId === tarot?.id);

    expect(game && entrySheet(game)).toBe('tarot');
  });

  it('keeps every Tarot deal at a zero sum', () => {
    const { templates, games } = seedData(0);
    const tarot = templates.find((t) => t.catalogId === 'tarot');

    for (const round of games.filter((g) => g.templateId === tarot?.id).flatMap((g) => g.rounds)) {
      const scores = Object.values(round.scores);

      expect(scores.reduce((a, b) => a + b, 0)).toBe(0);
      expect(scores.every((s) => s === 0)).toBe(false);
    }
  });
});
