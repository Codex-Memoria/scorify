import { beforeEach, describe, expect, it } from '@jest/globals';
import { DomainError } from '@/domain/errors';
import { toGameId } from '@/domain/game/ids';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { Game } from '@/domain/game/types';
import { draftsKept, keepDrafts } from '@/test/gameDrafts';
import { seatIdsOf } from '@/test/seats';
import type { TestApp } from '@/test/testApp';
import { createTestApp } from '@/test/testApp';

let app: TestApp;

beforeEach(async () => {
  app = createTestApp({ nowMs: 1_000 });
  await app.services.app.start();
});

/** A quick game of two guests, one round of 55 to 20 played when `played`. */
async function aRunningGame(played: boolean): Promise<Game> {
  const participants = ['Ana', 'Ben'].map((guestName, color) => ({ guestName, color }));
  const game = await app.services.games.start({ templateId: null, name: 'Test', rules: QUICK_RULES, participants });
  if (!played) return game;
  const [a, b] = seatIdsOf(game, 2);

  return app.services.games.submitRound(game.id, { [a]: 55, [b]: 20 });
}

describe('changing the rules of a running game', () => {
  it('saves the new rules and plays on', async () => {
    const game = await aRunningGame(true);

    const next = await app.services.games.changeRules(game.id, { ...QUICK_RULES, targetScore: 100 });

    expect(next).toEqual({ ...game, rulesSnapshot: { ...QUICK_RULES, targetScore: 100 } });
    expect(app.db.stored('games', game.id)).toEqual(next);
  });

  it('ends the game at the time of the change when a seat is already at the new target', async () => {
    const game = await aRunningGame(true);
    app.clock.nowMs = 5_000;

    const over = await app.services.games.changeRules(game.id, { ...QUICK_RULES, targetScore: 50 });

    expect(over).toMatchObject({ status: 'finished', endReason: 'target', endedAt: 5_000 });
  });

  it('keeps what is typed for a round when only its goals change', async () => {
    const game = await aRunningGame(false);
    keepDrafts(app.services, game);
    const kept = draftsKept(app.services, game);

    await app.services.games.changeRules(game.id, { ...QUICK_RULES, targetScore: 100 });

    expect(draftsKept(app.services, game)).toEqual(kept);
  });

  it('forgets what was typed or deleted under another way of counting, which would no longer fit', async () => {
    const game = await aRunningGame(true);
    await app.services.games.deleteRound(game.id, 1);
    keepDrafts(app.services, game);

    await app.services.games.changeRules(game.id, { ...QUICK_RULES, calculator: 'wins' });

    expect(draftsKept(app.services, game)).toEqual([]);
    expect(app.store.getState().removedRound).toBeUndefined();
  });

  it('refuses a game that is gone', async () => {
    await expect(app.services.games.changeRules(toGameId('gone'), QUICK_RULES)).rejects.toEqual(new DomainError('gameNotFound'));
  });
});
