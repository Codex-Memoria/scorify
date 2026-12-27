import { describe, expect, it } from '@jest/globals';
import type { Game, Player } from '@/domain/game/types';
import { toGameId, toParticipantId, toPlayerId } from '@/domain/game/ids';
import { QUICK_RULES } from '@/domain/game/scoring';
import { aBeloteGame } from '@/test/aBeloteGame';
import { aDeal } from '@/test/aDeal';
import { createMemoryDatabase } from '@/test/memoryDatabase';
import { bySeat } from '@/test/seats';

const ana: Player = { id: toPlayerId('p1'), name: 'Ana', avatar: 'superhero', createdAt: 0 };
const game: Game = {
  id: toGameId('g1'),
  templateId: null,
  name: 'Uno',
  rulesSnapshot: QUICK_RULES,
  participants: [{ id: toParticipantId('a'), playerId: ana.id, color: 0 }],
  rounds: [],
  status: 'running',
  startedAt: 0,
};

describe('memory database', () => {
  it('refuses a write through the database from within a transaction, which would wait for it for ever', async () => {
    const db = createMemoryDatabase();

    await expect(db.runInTransaction(() => db.savePlayer(ana))).rejects.toThrow('A transaction writes through tx');
    expect(db.tables.players.size).toBe(0);
  });

  it('refuses to save a record that would not read back, naming the key at fault, and keeps none of it', async () => {
    const db = createMemoryDatabase();
    const unreadable = { ...game, extra: 1 };

    await expect(db.saveGame(unreadable)).rejects.toMatchObject({
      message: 'The app saved a game record it cannot read back',
      cause: { message: 'extra: not a field this version knows' },
    });
    expect(db.tables.games.size).toBe(0);
  });

  describe('a Belote round whose scores are not those of the deal it keeps', () => {
    const stale = { ...aBeloteGame({ rounds: [{ index: 1, scores: bySeat({ a: 101, b: 62 }), deal: aDeal() }] }), id: toGameId('g1') };
    const held = { ...aBeloteGame({ rounds: [{ index: 1, scores: bySeat({ a: 100, b: 62 }), deal: aDeal() }] }), id: toGameId('g1') };

    it('is refused when a game already stored gains it', async () => {
      const db = createMemoryDatabase();
      await db.saveGame({ ...held, rounds: [] });

      await expect(db.saveGame(stale)).rejects.toMatchObject({ cause: { path: 'scores', reason: 'not the scores its deal gives' } });
      expect(db.stored('games', 'g1')).toMatchObject({ rounds: [] });
    });

    it('is saved by a game that comes in with it, played elsewhere', async () => {
      const db = createMemoryDatabase();

      await db.saveGame(stale);

      expect(db.stored('games', 'g1')).toMatchObject({ rounds: [{ scores: { a: 101, b: 62 } }] });
    });

    it('is saved again with the game it was stored in, a round further', async () => {
      const db = createMemoryDatabase();
      await db.saveGame(stale);
      const further = { ...stale, rounds: [...stale.rounds, { index: 2, scores: bySeat({ a: 1, b: 2 }) }] };

      await db.saveGame(further);

      expect(db.stored('games', 'g1')).toMatchObject({ rounds: [{ index: 1 }, { index: 2 }] });
    });
  });
});
