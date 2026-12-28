import { avatarPlace } from '@/domain/avatars/avatars';
import { guideText } from '@/catalog/guides';
import { CATALOG } from '@/catalog/list';
import { beforeEach, describe, expect, it } from '@jest/globals';
import { dealerFor } from '@/domain/game/dealer';
import { appendDeal } from '@/domain/game/dealRounds';
import { canDeleteRound } from '@/domain/game/rounds';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { DealRecord, Game, GameRound, Rules } from '@/domain/game/types';
import type { Announcement } from '@/domain/rulesets/belote/belote';
import type { Rematch } from '@/services/games/createGamesService';
import { createGamesService } from '@/services/games/createGamesService';
import { aDeal } from '@/test/aDeal';
import { draftsKept, keepDrafts } from '@/test/gameDrafts';
import { seatIdsOf } from '@/test/seats';
import type { TestApp } from '@/test/testApp';
import { createTestApp } from '@/test/testApp';
import { decodeGame } from '@/domain/decode/decodeGame';
import { firstOf, required } from '@/test/required';
import { DomainError } from '@/domain/errors';
import { carriedPoints } from '@/domain/rulesets/belote/belote';
import type { GameId, ParticipantId } from '@/domain/game/ids';
import { toGameId, toParticipantId, toPlayerId } from '@/domain/game/ids';

const MILLE: Rules = { ...QUICK_RULES, targetScore: 6000, scoreStep: 100 };

let app: TestApp;

beforeEach(async () => {
  app = createTestApp({ nowMs: 1_000 });
  await app.services.app.start();
});

/** A game of `players` guests named J1, J2… */
function startGame(rules: Rules = MILLE, players = 3): Promise<Game> {
  const participants = Array.from({ length: players }, (_, i) => ({ guestName: `J${i + 1}`, color: i }));
  return app.services.games.start({ templateId: null, name: 'Test', rules, participants });
}

const idsOf = (game: Pick<Game, 'participants'>): ParticipantId[] => game.participants.map((p) => p.id);
const seatsOf = (game: Pick<Game, 'participants'>): readonly [ParticipantId, ParticipantId, ParticipantId] => firstOf(idsOf(game), 3, 'seats');
const gameInStore = (id: string): Game | undefined => app.store.getState().games.find((g) => g.id === id);

describe('rounds', () => {
  it('appends rounds and keeps the game running below the target', async () => {
    const game = await startGame();
    const [a, b, c] = seatsOf(game);

    const next = await app.services.games.submitRound(game.id, { [a]: 1000, [b]: 2000, [c]: 300 });

    expect(next.rounds).toHaveLength(1);
    expect(next.status).toBe('running');
    expect(app.db.stored('games', game.id)).toEqual(next);
  });

  it('accepts negative scores and big jumps past the target, then ends the game', async () => {
    const game = await startGame();
    const [a, b, c] = seatsOf(game);
    await app.services.games.submitRound(game.id, { [a]: 0, [b]: -1000, [c]: 0 });

    const done = await app.services.games.submitRound(game.id, { [a]: 10000, [b]: 0, [c]: 0 });

    expect(done).toMatchObject({ status: 'finished', endReason: 'target' });
  });

  it('dates the end of a game by the clock', async () => {
    const game = await startGame();
    const [a, b, c] = seatsOf(game);
    app.clock.nowMs = 5_000;

    const done = await app.services.games.submitRound(game.id, { [a]: 7000, [b]: 0, [c]: 0 });

    expect(done).toMatchObject({ status: 'finished', endedAt: 5_000 });
  });

  it('never ends a quick game on its own', async () => {
    const game = await startGame(QUICK_RULES);
    const [a, b, c] = seatsOf(game);

    const next = await app.services.games.submitRound(game.id, { [a]: 10000, [b]: 0, [c]: 0 });

    expect(next.status).toBe('running');
  });

  it('replaces any round by number without touching the others', async () => {
    const game = await startGame();
    const [a, b, c] = seatsOf(game);
    await app.services.games.submitRound(game.id, { [a]: 100, [b]: 0, [c]: 0 });
    await app.services.games.submitRound(game.id, { [a]: 200, [b]: 0, [c]: 0 });

    const next = await app.services.games.submitRound(game.id, { [a]: 999, [b]: 1, [c]: 2 }, { replaceIndex: 1 });

    expect(next.rounds.map((r) => r.scores[a])).toEqual([999, 200]);
    expect(next.rounds.map((r) => r.index)).toEqual([1, 2]);
  });

  it('refuses to replace or delete a round the game does not have, and writes nothing', async () => {
    const game = await startGame();
    const [a, b, c] = seatsOf(game);
    const played = await app.services.games.submitRound(game.id, { [a]: 100, [b]: 0, [c]: 0 });

    await expect(app.services.games.submitRound(game.id, { [a]: 1, [b]: 0, [c]: 0 }, { replaceIndex: 2 })).rejects.toThrow('Round 2');
    await expect(app.services.games.deleteRound(game.id, 0)).rejects.toThrow('Round 0');

    expect(app.db.stored('games', game.id)).toEqual(played);
  });

  it('refuses a round for a game that is gone', async () => {
    await expect(app.services.games.submitRound(toGameId('gone'), {})).rejects.toMatchObject({ key: 'gameNotFound' });
  });

  it('refuses to delete a Belote round that holds points the next deal takes, and writes nothing', async () => {
    const game = await startGame({ ...QUICK_RULES, calculator: 'belote' });
    const [a, b, c] = seatsOf(game);
    await app.services.games.submitRound(game.id, { [a]: 0, [b]: 81, [c]: 0 }, { held: 81 });
    const played = await app.services.games.submitRound(game.id, { [a]: 100, [b]: 0, [c]: 0 });

    await expect(app.services.games.deleteRound(game.id, 1)).rejects.toThrow(`Round 1 of game ${game.id} holds or takes a litige`);

    expect(app.db.stored('games', game.id)).toEqual(played);
  });

  it('has nothing to undo in a game without rounds', async () => {
    const game = await startGame();

    await app.services.games.undoLastRound(game.id);

    expect(app.db.stored('games', game.id)).toEqual(game);
  });

  it('keeps the Yams box each player filled', async () => {
    const game = await startGame();
    const [a, b, c] = seatsOf(game);
    const yams = {
      [a]: { box: 'fullHouse' as const, points: 25 },
      [b]: { box: 'sixes' as const, points: 18 },
      [c]: { box: 'chance' as const, points: 21 },
    };

    const next = await app.services.games.submitRound(game.id, { [a]: 25, [b]: 18, [c]: 21 }, { yams });

    expect(next.rounds[0]?.yams).toEqual(yams);
  });

  it('holds nothing for the next deal once a litige is corrected by hand', async () => {
    const game = await startGame({ ...QUICK_RULES, calculator: 'belote' });
    const [a, b, c] = seatsOf(game);
    await app.services.games.submitRound(game.id, { [a]: 0, [b]: 81, [c]: 0 }, { held: 81 });

    const next = await app.services.games.submitRound(game.id, { [a]: 100, [b]: 62, [c]: 0 }, { replaceIndex: 1 });

    expect(next.rounds[0]).toEqual({ index: 1, scores: { [a]: 100, [b]: 62, [c]: 0 } });
    expect(carriedPoints(next)).toBe(0);
    expect(canDeleteRound(next, 1)).toBe(true);
  });

  describe('Belote rounds that keep their deal', () => {
    /** A Belote game of two seats played from `deals` of its first seat, which the store holds: the service takes no deal. */
    async function dealtGame(...points: readonly number[]): Promise<Game> {
      const game = await startGame({ ...QUICK_RULES, calculator: 'belote' }, 2);
      const [a] = seatIdsOf(game, 1);
      const played = points.reduce<Game>((g, taken) => ({ ...g, rounds: appendDeal(g, aDeal({ taker: a, takerPoints: taken })) }), game);
      app.store.getState().putGame(played);
      return played;
    }

    describe('the service entries of a deal', () => {
      it('submits a deal as a new round scored from it, and saves it with its deal', async () => {
        const game = await startGame({ ...QUICK_RULES, calculator: 'belote' }, 2);
        const [a, b] = seatIdsOf(game, 2);

        const next = await app.services.games.submitDeal(game.id, aDeal({ taker: a, takerPoints: 100 }));

        expect(next.rounds).toEqual([{ index: 1, scores: { [a]: 100, [b]: 62 }, deal: aDeal({ taker: a, takerPoints: 100 }) }]);
        expect(app.db.stored('games', game.id)).toEqual(next);
      });

      it('replaces the deal of a round, the round scored again from it, and drops the offer to put a deleted round back', async () => {
        const game = await dealtGame(100, 110, 120);
        const [a, b] = seatIdsOf(game, 2);
        await app.services.games.deleteRound(game.id, 3);

        const next = await app.services.games.replaceDeal(game.id, 2, aDeal({ taker: a, takerPoints: 90 }));

        expect(next.rounds[1]).toEqual({ index: 2, scores: { [a]: 90, [b]: 72 }, deal: aDeal({ taker: a, takerPoints: 90 }) });
        expect(app.store.getState().removedRound).toBeUndefined();
        expect(decodeGame(app.db.stored('games', game.id)).ok).toBe(true);
      });

      it.each([
        ['a litige on a round before the last', [100, 100], 1, 81, 'dealLitigeNotLast'],
        ['a round whose litige a later round took', [81, 100], 1, 100, 'dealLitigeTaken'],
      ] as const)('refuses %s with the rule it breaks, and writes nothing', async (_name, points, index, replacing, key) => {
        const game = await dealtGame(...points);
        const [a] = seatIdsOf(game, 1);
        const before = gameInStore(game.id);

        await expect(app.services.games.replaceDeal(game.id, index, aDeal({ taker: a, takerPoints: replacing }))).rejects.toMatchObject({ key });

        expect(gameInStore(game.id)).toEqual(before);
      });

      it('refuses a round that was typed by hand, which has no deal', async () => {
        const game = await startGame({ ...QUICK_RULES, calculator: 'belote' }, 2);
        const [a, b] = seatIdsOf(game, 2);
        await app.services.games.submitRound(game.id, { [a]: 70, [b]: 20 });

        await expect(app.services.games.replaceDeal(game.id, 1, aDeal({ taker: a }))).rejects.toMatchObject({ key: 'dealNoDeal' });
      });

      it('refuses a round whose deal the scoring no longer gives its scores', async () => {
        const game = await dealtGame(100);
        const [a] = seatIdsOf(game, 1);
        app.store.getState().putGame({ ...game, rulesSnapshot: { ...game.rulesSnapshot, belote: { roundToTen: true } } });

        await expect(app.services.games.replaceDeal(game.id, 1, aDeal({ taker: a }))).rejects.toMatchObject({ key: 'dealDiverged' });
      });

      it('drops the offer to put a deleted round back when a deal is added, so the litige it took is never counted twice', async () => {
        const game = await dealtGame(81, 100);
        const [a] = seatIdsOf(game, 1);
        const taker = required(game.rounds[1], 'the round that took the litige');
        await app.services.games.deleteRound(game.id, 2);

        await app.services.games.submitDeal(game.id, aDeal({ taker: a, takerPoints: 100 }));

        expect(app.store.getState().removedRound).toBeUndefined();
        await expect(app.services.games.restoreRound(game.id, taker)).rejects.toMatchObject({ key: 'roundNotRestorable' });
      });

      it.each<[string, (seat: ParticipantId) => Partial<DealRecord>]>([
        ['more card points than a deal has', () => ({ takerPoints: 200 })],
        ['nine announcements for a seat', (seat) => ({ announced: { [seat]: Array<Announcement>(9).fill('tierce') } })],
        ['two belotes under one trump', (seat) => ({ belotes: { [seat]: 2 } })],
      ])('refuses a deal with %s, which a game could not be read back with, and writes nothing', async (_name, overOf) => {
        const game = await dealtGame(100, 110);
        const [taker] = seatIdsOf(game, 1);
        const before = gameInStore(game.id);
        const deal = aDeal({ ...overOf(taker), taker });

        await expect(app.services.games.submitDeal(game.id, deal)).rejects.toThrow('Deal refused');
        await expect(app.services.games.replaceDeal(game.id, 2, deal)).rejects.toThrow('Deal refused');

        expect(gameInStore(game.id)).toEqual(before);
      });

      it('refuses a game that is gone', async () => {
        await expect(app.services.games.replaceDeal(toGameId('gone'), 1, aDeal())).rejects.toMatchObject({ key: 'gameNotFound' });
        await expect(app.services.games.submitDeal(toGameId('gone'), aDeal())).rejects.toMatchObject({ key: 'gameNotFound' });
      });
    });

    it('takes the deal off a litige corrected by hand and off the round that took its points, so the game still reads back', async () => {
      const game = await dealtGame(81, 100);
      const [a, b] = seatIdsOf(game, 2);

      const next = await app.services.games.submitRound(game.id, { [a]: 100, [b]: 62 }, { replaceIndex: 1 });

      expect(next.rounds.map((round) => round.deal)).toEqual([undefined, undefined]);
      expect(next.rounds[1]?.scores).toEqual(game.rounds[1]?.scores);
      expect(decodeGame(app.db.stored('games', game.id)).ok).toBe(true);
    });

    it('puts a deleted round back, deal included', async () => {
      const game = await dealtGame(100, 110, 120);
      await app.services.games.deleteRound(game.id, 2);

      await app.services.games.restoreRound(game.id, required(game.rounds[1], 'the second round'));

      expect(gameInStore(game.id)?.rounds).toEqual(game.rounds);
    });

    it('puts a round back among deals the scoring no longer gives their scores, which it does not make worse', async () => {
      const game = await dealtGame(100, 110, 120);
      const rescored = { ...game, rulesSnapshot: { ...game.rulesSnapshot, belote: { roundToTen: true } } };
      app.store.getState().putGame(rescored);
      // Stored as it was played, before the scoring changed.
      app.db.tables.games.set(game.id, JSON.stringify(rescored));
      await app.services.games.deleteRound(game.id, 2);

      await app.services.games.restoreRound(game.id, required(game.rounds[1], 'the second round'));

      expect(gameInStore(game.id)?.rounds).toEqual(game.rounds);
    });

    it('refuses to put a round back when a deal played since would no longer hold what it scores, and writes nothing', async () => {
      const game = await dealtGame(81, 100);
      const [a] = seatIdsOf(game, 1);
      await app.services.games.deleteRound(game.id, 2);
      const since = required(gameInStore(game.id), 'the game');
      app.store.getState().putGame({ ...since, rounds: appendDeal(since, aDeal({ taker: a, takerPoints: 90 })) });
      const before = gameInStore(game.id);

      await expect(app.services.games.restoreRound(game.id, required(game.rounds[1], 'the second round'))).rejects.toMatchObject({
        key: 'roundNotRestorable',
      });

      expect(gameInStore(game.id)).toEqual(before);
    });
  });

  it('ends the game when editing an earlier round pushes a total past the target', async () => {
    const game = await startGame();
    const [a, b, c] = seatsOf(game);
    await app.services.games.submitRound(game.id, { [a]: 100, [b]: 0, [c]: 0 });
    await app.services.games.submitRound(game.id, { [a]: 100, [b]: 0, [c]: 0 });

    const next = await app.services.games.submitRound(game.id, { [a]: 7000, [b]: 0, [c]: 0 }, { replaceIndex: 1 });

    expect(next.status).toBe('finished');
  });

  it('deletes a round, renumbers the rest and reopens a game the rules had ended', async () => {
    const game = await startGame();
    const [a, b, c] = seatsOf(game);
    await app.services.games.submitRound(game.id, { [a]: 100, [b]: 0, [c]: 0 });
    await app.services.games.submitRound(game.id, { [a]: 6000, [b]: 0, [c]: 0 });
    await app.services.games.submitRound(game.id, { [a]: 300, [b]: 0, [c]: 0 });

    await app.services.games.deleteRound(game.id, 2);

    const after = gameInStore(game.id);
    expect(after?.rounds.map((r) => r.index)).toEqual([1, 2]);
    expect(after?.rounds.map((r) => r.scores[a])).toEqual([100, 300]);
    expect(after?.status).toBe('running');
  });

  it('puts a deleted round back at its place, the later rounds renumbered again', async () => {
    const game = await startGame();
    const [a, b, c] = seatsOf(game);
    for (const points of [100, 200, 300]) await app.services.games.submitRound(game.id, { [a]: points, [b]: 0, [c]: 0 });
    const before = required(gameInStore(game.id), 'the game').rounds;
    await app.services.games.deleteRound(game.id, 2);

    await app.services.games.restoreRound(game.id, required(before[1], 'the second round'));

    expect(gameInStore(game.id)?.rounds).toEqual(before);
    expect(app.db.stored('games', game.id)).toMatchObject({ rounds: before });
  });

  it('ends again a game whose end the deleted round had made', async () => {
    const game = await startGame();
    const [a, b, c] = seatsOf(game);
    await app.services.games.submitRound(game.id, { [a]: 100, [b]: 0, [c]: 0 });
    await app.services.games.submitRound(game.id, { [a]: 6000, [b]: 0, [c]: 0 });
    const last = required(required(gameInStore(game.id), 'the game').rounds[1], 'the last round');
    await app.services.games.deleteRound(game.id, 2);
    expect(gameInStore(game.id)?.status).toBe('running');

    await app.services.games.restoreRound(game.id, last);

    expect(gameInStore(game.id)).toMatchObject({ status: 'finished', endReason: 'target' });
  });

  it('refuses a round that fits nowhere and a game that is gone', async () => {
    const game = await startGame();
    const [a, b, c] = seatsOf(game);
    const played = await app.services.games.submitRound(game.id, { [a]: 100, [b]: 0, [c]: 0 });

    await expect(app.services.games.restoreRound(game.id, { index: 3, scores: {} })).rejects.toThrow('Round 3');
    await expect(app.services.games.restoreRound(toGameId('gone'), { index: 1, scores: {} })).rejects.toMatchObject({ key: 'gameNotFound' });

    expect(app.db.stored('games', game.id)).toEqual(played);
  });

  describe('the deleted round offered back', () => {
    /** A game of three rounds, the second deleted. */
    async function deletedSecond(): Promise<{ readonly game: Game; readonly second: GameRound }> {
      const game = await startGame();
      const [a, b, c] = seatsOf(game);
      for (const points of [100, 200, 300]) await app.services.games.submitRound(game.id, { [a]: points, [b]: 0, [c]: 0 });
      const second = required(required(gameInStore(game.id), 'the game').rounds[1], 'the second round');
      await app.services.games.deleteRound(game.id, 2);
      return { game, second };
    }

    it('is kept by the deletion, in the update that shows the game without it', async () => {
      const { game, second } = await deletedSecond();

      expect(app.store.getState().removedRound).toEqual({ gameId: game.id, round: second });
      expect(gameInStore(game.id)?.rounds).toHaveLength(2);
    });

    it('is dropped by putting it back', async () => {
      const { game, second } = await deletedSecond();

      await app.services.games.restoreRound(game.id, second);

      expect(app.store.getState().removedRound).toBeUndefined();
    });

    it('is dropped on the player moving on, for that game only', async () => {
      const { game } = await deletedSecond();

      app.services.games.forgetRemovedRound(toGameId('another'));
      expect(app.store.getState().removedRound).toBeDefined();
      app.services.games.forgetRemovedRound(game.id);

      expect(app.store.getState().removedRound).toBeUndefined();
    });

    it('is not kept by undoing the last round, which the menu does without a banner', async () => {
      const game = await startGame();
      const [a, b, c] = seatsOf(game);
      await app.services.games.submitRound(game.id, { [a]: 100, [b]: 0, [c]: 0 });

      await app.services.games.undoLastRound(game.id);

      expect(app.store.getState().removedRound).toBeUndefined();
    });

    it.each([
      ['a round added', (id: GameId, scores: Record<ParticipantId, number>) => app.services.games.submitRound(id, scores)],
      [
        'a round corrected by hand',
        (id: GameId, scores: Record<ParticipantId, number>) => app.services.games.submitRound(id, scores, { replaceIndex: 1 }),
      ],
      ['the last round undone', (id: GameId) => app.services.games.undoLastRound(id)],
    ])('is dropped by %s, which it may no longer fit', async (_name, write) => {
      const { game } = await deletedSecond();
      const [a, b, c] = seatsOf(game);

      await write(game.id, { [a]: 5, [b]: 0, [c]: 0 });

      expect(app.store.getState().removedRound).toBeUndefined();
    });

    it('is kept by a round written to another game', async () => {
      const { game } = await deletedSecond();
      const other = await startGame();
      const [a, b, c] = seatsOf(other);

      await app.services.games.submitRound(other.id, { [a]: 5, [b]: 0, [c]: 0 });

      expect(app.store.getState().removedRound?.gameId).toBe(game.id);
    });

    it('is no more offered for the round that took the points of a litige once that litige is corrected by hand', async () => {
      const game = await startGame({ ...QUICK_RULES, calculator: 'belote' });
      const [a, b, c] = seatsOf(game);
      await app.services.games.submitRound(game.id, { [a]: 0, [b]: 81, [c]: 0 }, { held: 81 });
      await app.services.games.submitRound(game.id, { [a]: 181, [b]: 62, [c]: 0 });
      await app.services.games.deleteRound(game.id, 2);

      await app.services.games.submitRound(game.id, { [a]: 100, [b]: 62, [c]: 0 }, { replaceIndex: 1 });

      expect(app.store.getState().removedRound).toBeUndefined();
    });

    it('goes with the game when it is deleted', async () => {
      const { game } = await deletedSecond();

      await app.services.games.delete(game.id);

      expect(app.store.getState().removedRound).toBeUndefined();
    });
  });

  it('undoing the last round reopens a game that round had finished', async () => {
    const game = await startGame();
    const [a, b, c] = seatsOf(game);
    const done = await app.services.games.submitRound(game.id, { [a]: 7000, [b]: 0, [c]: 0 });
    expect(done.status).toBe('finished');

    await app.services.games.undoLastRound(game.id);

    const reopened = gameInStore(game.id);
    expect(reopened).toMatchObject({ status: 'running', rounds: [] });
    expect(reopened).not.toHaveProperty('endReason');
  });

  it('keeps the reason a game ended for when it is finished again', async () => {
    const game = await startGame();
    const [a, b, c] = seatsOf(game);
    await app.services.games.submitRound(game.id, { [a]: 7000, [b]: 0, [c]: 0 });

    await app.services.games.finish(game.id);

    expect(gameInStore(game.id)).toMatchObject({ status: 'finished', endReason: 'target' });
  });

  it('plays on a game ended by hand, its titles dropped', async () => {
    const game = await startGame(QUICK_RULES);
    const [a, b, c] = seatsOf(game);
    await app.services.games.submitRound(game.id, { [a]: 5, [b]: 0, [c]: 0 });
    await app.services.games.finish(game.id);

    await app.services.games.resume(game.id);

    const resumed = gameInStore(game.id);
    expect(resumed).toMatchObject({ status: 'running', rounds: [{ index: 1 }] });
    expect(resumed).not.toHaveProperty('titles');
  });

  it('refuses to resume a game its rules ended, which a correction reopens instead', async () => {
    const game = await startGame();
    const [a, b, c] = seatsOf(game);
    await app.services.games.submitRound(game.id, { [a]: 7000, [b]: 0, [c]: 0 });

    await expect(app.services.games.resume(game.id)).rejects.toThrow('was not ended by hand');
    expect(gameInStore(game.id)?.status).toBe('finished');
  });

  it('keeps a title per seat once finished, and drops them when play resumes', async () => {
    const game = await startGame(MILLE);
    const [a, b, c] = seatsOf(game);
    const done = await app.services.games.submitRound(game.id, { [a]: 6000, [b]: 0, [c]: 0 });
    expect(app.db.stored('games', game.id)).toMatchObject({ titles: { [a]: expect.anything(), [b]: expect.anything(), [c]: expect.anything() } });

    await app.services.games.deleteRound(done.id, 1);

    expect(app.db.stored('games', game.id)).not.toHaveProperty('titles');
  });
});

describe('starting a game', () => {
  const participants = [{ guestName: 'J1', color: 0 }];

  it('gives the game the id its caller chose, to note it before the game exists', async () => {
    const game = await app.services.games.start({ id: toGameId('chosen'), templateId: null, name: 'Test', rules: MILLE, participants });

    expect(game.id).toBe('chosen');
    expect(gameInStore('chosen')).toBe(game);
  });

  it('draws an id when the caller chose none', async () => {
    const game = await app.services.games.start({ templateId: null, name: 'Test', rules: MILLE, participants });

    expect(game.id).toMatch(/^id\d+$/);
    expect(gameInStore(game.id)).toBe(game);
  });

  it('keeps out of the game the rules its calculator never reads, as the rules card of a quick game can leave them', async () => {
    const rules: Rules = { ...QUICK_RULES, calculator: 'wins', targetScore: 3, onTarget: 'oneMoreRound', floorAtZero: true };

    const game = await app.services.games.start({ templateId: null, name: 'Test', rules, participants });

    expect(game.rulesSnapshot).toEqual({ ...QUICK_RULES, calculator: 'wins', targetScore: 3 });
    expect(app.db.stored('games', game.id)).toEqual(game);
  });
});

describe('a catalogue game', () => {
  const skyjo = required(
    CATALOG.find((g) => g.id === 'skyjo'),
    'Skyjo in the catalogue'
  );
  const participants = [
    { guestName: 'Ana', color: 0 },
    { guestName: 'Ben', color: 1 },
  ];

  it('gets its template when its first game starts, and the game points to it', async () => {
    const game = await app.services.games.startFromCatalog(skyjo, 'fr', { name: 'Skyjo', rules: skyjo.rules, participants });

    const [template] = app.store.getState().templates;
    expect(template).toMatchObject({ name: 'Skyjo', catalogId: 'skyjo', createdAt: 1_000 });
    expect(game.templateId).toBe(template?.id);
    expect(app.db.stored('templates', required(template, 'the template').id)).toEqual(template);
  });

  it('keeps one template over several games, and the rules the game was started with', async () => {
    await app.services.games.startFromCatalog(skyjo, 'fr', { name: 'Skyjo', rules: skyjo.rules, participants });

    const second = await app.services.games.startFromCatalog(skyjo, 'fr', {
      name: 'Skyjo',
      rules: { ...skyjo.rules, targetScore: 50 },
      participants,
    });

    expect(app.store.getState().templates).toHaveLength(1);
    expect(second.rulesSnapshot.targetScore).toBe(50);
    expect(app.store.getState().templates[0]?.targetScore).toBe(skyjo.rules.targetScore);
  });
});

describe('the catalogue entry a game carries (decision 0032)', () => {
  const skyjo = required(
    CATALOG.find((g) => g.id === 'skyjo'),
    'Skyjo in the catalogue'
  );
  const participants = [{ guestName: 'Ana', color: 0 }];

  it('is the entry the game starts from', async () => {
    const game = await app.services.games.startFromCatalog(skyjo, 'fr', { name: 'Skyjo', rules: skyjo.rules, participants });

    expect(game.catalogId).toBe('skyjo');
    expect(app.db.stored('games', game.id)).toMatchObject({ catalogId: 'skyjo' });
  });

  it('is the entry of a saved game added from the catalogue', async () => {
    const template = await app.services.templates.ensureCatalogGame(skyjo, 'fr');

    const game = await app.services.games.start({ templateId: template.id, name: template.name, rules: skyjo.rules, participants });

    expect(game.catalogId).toBe('skyjo');
  });

  it.each(['Les Aventuriers du Rail', 'Ticket to Ride'])('is the entry named like a hand-made saved game: %s', async (name) => {
    const template = await app.services.templates.save({ ...MILLE, name });

    const game = await app.services.games.start({ templateId: template.id, name, rules: MILLE, participants });

    expect(game.catalogId).toBe('aventuriers-du-rail');
  });

  it('is absent for a hand-made saved game of another name', async () => {
    const template = await app.services.templates.save({ ...MILLE, name: 'Mon jeu' });

    const game = await app.services.games.start({ templateId: template.id, name: 'Mon jeu', rules: MILLE, participants });

    expect(game).not.toHaveProperty('catalogId');
    expect(app.db.stored('games', game.id)).not.toHaveProperty('catalogId');
  });

  it('is absent for a quick game', async () => {
    const game = await startGame();

    expect(game).not.toHaveProperty('catalogId');
    expect(app.db.stored('games', game.id)).not.toHaveProperty('catalogId');
  });
});

describe('a catalogue game whose game fails to save', () => {
  const skyjo = required(
    CATALOG.find((g) => g.id === 'skyjo'),
    'Skyjo in the catalogue'
  );
  const input = { name: 'Skyjo', rules: skyjo.rules, participants: [{ guestName: 'Ana', color: 0 }] };

  it('keeps its template, which the retry reuses', async () => {
    const saveGame = app.db.saveGame;
    app.db.saveGame = () => Promise.reject(new Error('disk full'));
    await expect(app.services.games.startFromCatalog(skyjo, 'fr', input)).rejects.toThrow('disk full');
    const [kept] = app.store.getState().templates;
    app.db.saveGame = saveGame;

    const game = await app.services.games.startFromCatalog(skyjo, 'fr', input);

    expect(app.store.getState().templates).toEqual([kept]);
    expect(game.templateId).toBe(kept?.id);
  });
});

describe('rematch', () => {
  /** The table and rules a rematch of `game` is given, untouched. */
  const asPlayed = (game: Readonly<Game>): Rematch => ({ locale: 'fr', rules: game.rulesSnapshot, participants: game.participants });

  it('starts a game under the same name, on the table and rules given', async () => {
    const first = await startGame(MILLE);
    const participants = [{ guestName: 'Dan', color: 2 }];

    const next = await app.services.games.rematch(first.id, { locale: 'fr', rules: QUICK_RULES, participants });

    expect(next).toMatchObject({ name: first.name, rulesSnapshot: QUICK_RULES, status: 'running', rounds: [], participants });
    expect(gameInStore(next.id)).toEqual(next);
  });

  it('refuses the rematch of a game that is gone', async () => {
    await expect(app.services.games.rematch(toGameId('gone'), { locale: 'fr', rules: QUICK_RULES, participants: [] })).rejects.toEqual(
      new DomainError('gameNotFound')
    );
  });

  describe('of a catalogue game', () => {
    const skyjo = required(
      CATALOG.find((g) => g.id === 'skyjo'),
      'Skyjo in the catalogue'
    );
    const input = { name: 'Skyjo', rules: skyjo.rules, participants: [{ guestName: 'Ana', color: 0 }] };

    it('brings the game back to the user’s games once its template was removed', async () => {
      const first = await app.services.games.startFromCatalog(skyjo, 'fr', input);
      await app.services.templates.delete(required(first.templateId, 'the template'));

      const next = await app.services.games.rematch(first.id, asPlayed(first));

      const [template] = app.store.getState().templates;
      expect(template).toMatchObject({ catalogId: 'skyjo', name: 'Skyjo' });
      expect(next.templateId).toBe(template?.id);
    });

    it('keeps the template the game already has', async () => {
      const first = await app.services.games.startFromCatalog(skyjo, 'fr', input);

      const next = await app.services.games.rematch(first.id, asPlayed(first));

      expect(next.templateId).toBe(first.templateId);
      expect(app.store.getState().templates).toHaveLength(1);
    });

    it('leaves a game made by hand gone once its template was removed', async () => {
      const template = await app.services.templates.save({ ...MILLE, name: 'Mon jeu' });
      const first = await app.services.games.start({ templateId: template.id, name: 'Mon jeu', rules: MILLE, participants: input.participants });
      await app.services.templates.delete(template.id);

      await app.services.games.rematch(first.id, asPlayed(first));

      expect(app.store.getState().templates).toEqual([]);
    });

    it('brings back the saved game of a game named in a language its names index lacks', async () => {
      const ticket = required(
        CATALOG.find((g) => g.id === 'aventuriers-du-rail'),
        'Ticket to Ride in the catalogue'
      );
      const { name } = guideText(ticket, 'de');
      const first = await app.services.games.startFromCatalog(ticket, 'de', { name, rules: ticket.rules, participants: input.participants });
      await app.services.templates.delete(required(first.templateId, 'the template'));

      const next = await app.services.games.rematch(first.id, { ...asPlayed(first), locale: 'de' });

      const [template] = app.store.getState().templates;
      expect(template).toMatchObject({ catalogId: 'aventuriers-du-rail', name: 'Zug um Zug' });
      expect(next).toMatchObject({ templateId: template?.id, catalogId: 'aventuriers-du-rail' });
    });

    describe('stored without its catalogue entry', () => {
      /** A game of Skyjo under its catalogue template that carries no catalogue entry. */
      async function storedWithoutEntry(): Promise<Game> {
        const { catalogId: _catalogId, ...game } = await app.services.games.startFromCatalog(skyjo, 'fr', input);
        app.store.getState().putGame(game);
        return game;
      }

      it('takes the entry of the saved game it still has', async () => {
        const first = await storedWithoutEntry();

        const next = await app.services.games.rematch(first.id, asPlayed(first));

        expect(next).toMatchObject({ templateId: first.templateId, catalogId: 'skyjo' });
      });

      it('plays without a saved game or an entry once its saved game was removed', async () => {
        const first = await storedWithoutEntry();
        await app.services.templates.delete(required(first.templateId, 'the template'));

        const next = await app.services.games.rematch(first.id, asPlayed(first));

        expect(app.store.getState().templates).toEqual([]);
        expect(next).not.toHaveProperty('catalogId');
      });
    });
  });
});

describe('Yams rounds', () => {
  it('saves nothing for a box the sheet would not offer', async () => {
    const game = await startGame({ ...QUICK_RULES, calculator: 'yams' });
    const [a, b, c] = seatsOf(game);
    const turn = { [a]: 50, [b]: 0, [c]: 0 };
    await app.services.games.submitRound(game.id, turn, { yams: { [a]: { box: 'yams', points: 50 } } });

    await expect(app.services.games.submitRound(game.id, turn, { yams: { [a]: { box: 'yams', points: 50 } } })).rejects.toThrow(
      /^Yams box yams of seat .+ refused$/
    );
    expect(gameInStore(game.id)?.rounds).toHaveLength(1);
  });
});

describe('changes sent together', () => {
  it('applies each on top of the one before instead of overwriting it', async () => {
    const game = await startGame();
    const [a, b, c] = seatsOf(game);

    await Promise.all([
      app.services.games.submitRound(game.id, { [a]: 100, [b]: 0, [c]: 0 }),
      app.services.games.submitRound(game.id, { [a]: 0, [b]: 200, [c]: 0 }),
      app.services.games.reorderParticipants(game.id, [c, a, b]),
    ]);

    const decoded = decodeGame(app.db.stored('games', game.id));
    if (!decoded.ok) throw decoded.error;
    const saved = decoded.value;
    expect(saved.rounds.map((r) => r.scores)).toEqual([
      { [a]: 100, [b]: 0, [c]: 0 },
      { [a]: 0, [b]: 200, [c]: 0 },
    ]);
    expect(idsOf(saved)).toEqual([c, a, b]);
  });
});

describe('playing order', () => {
  it('saves a new order of the same seats', async () => {
    const game = await startGame();
    const [a, b, c] = seatsOf(game);

    await app.services.games.reorderParticipants(game.id, [c, a, b]);

    const decoded = decodeGame(app.db.stored('games', game.id));
    if (!decoded.ok) throw decoded.error;
    expect(idsOf(decoded.value)).toEqual([c, a, b]);
  });

  it('refuses a list that drops, repeats or invents a seat, and writes nothing', async () => {
    const game = await startGame();
    const [a, b, c] = seatsOf(game);

    for (const order of [
      [a, a, b],
      [a, b],
      [a, b, c, toParticipantId('x')],
      [a, b, toParticipantId('x')],
    ]) {
      await expect(app.services.games.reorderParticipants(game.id, order)).rejects.toThrow('Seat order');
    }

    expect(app.db.stored('games', game.id)).toEqual(game);
  });
});

describe('dealer', () => {
  it('starts with the first player dealing and can hand the deal on', async () => {
    const game = await startGame({ ...QUICK_RULES, rotatingDealer: true });
    const [a, b, c] = seatsOf(game);
    expect(game.firstDealerId).toBe(a);
    await app.services.games.submitRound(game.id, { [a]: 1, [b]: 0, [c]: 0 });

    await app.services.games.passDeal(game.id);

    const after = gameInStore(game.id);
    expect(after && dealerFor(after, 2)?.id).toBe(c);
    expect(after && dealerFor(after, 3)?.id).toBe(a);
  });

  it('leaves games without a rotating dealer alone', async () => {
    expect((await startGame()).firstDealerId).toBeUndefined();
  });
});

describe('deleting games', () => {
  it('forgets the round, match and finish order drafts of a deleted game and keeps the others', async () => {
    const [gone, kept] = [await startGame(), await startGame()];
    keepDrafts(app.services, gone);
    keepDrafts(app.services, kept);

    await app.services.games.delete(gone.id);

    expect(draftsKept(app.services, gone)).toEqual([]);
    expect(draftsKept(app.services, kept)).toEqual(['round', 'match', 'order', 'sheet', 'points']);
  });

  it('forgets the drafts of every game deleted in a batch', async () => {
    const [first, second] = [await startGame(), await startGame()];
    keepDrafts(app.services, first);
    keepDrafts(app.services, second);

    await app.services.games.deleteMany([first.id, second.id]);

    expect([...draftsKept(app.services, first), ...draftsKept(app.services, second)]).toEqual([]);
  });

  describe('when its drafts cannot be cleared', () => {
    const drafts = {
      clear: () => {
        throw new Error('storage unavailable');
      },
    };
    const gamesWithBrokenDrafts = () =>
      createGamesService({
        db: app.db,
        store: app.store,
        drafts,
        players: app.services.players,
        templates: app.services.templates,
        usage: { reportGame: () => undefined, reportDeletion: () => undefined },
        nowMs: () => app.clock.nowMs,
        newId: app.db.newId,
      });

    it('reports it once the game is gone from the database and the store', async () => {
      const game = await startGame();

      await expect(gamesWithBrokenDrafts().delete(game.id)).rejects.toThrow('storage unavailable');

      expect(gameInStore(game.id)).toBeUndefined();
      expect([...app.db.tables.games.keys()]).toEqual([]);
    });

    it('reports it for each game of a batch, with its cause, and still deletes them all', async () => {
      const games = [await startGame(), await startGame()];

      const deletion = gamesWithBrokenDrafts().deleteMany(games.map((g) => g.id));

      await expect(deletion).rejects.toThrow('2 of 2 games not deleted');
      await expect(deletion).rejects.toMatchObject({
        cause: games.map((g) =>
          expect.objectContaining({ message: `Game ${g.id} not deleted`, cause: expect.objectContaining({ message: 'storage unavailable' }) })
        ),
      });
      expect(app.store.getState().games).toEqual([]);
    });
  });

  it('keeps the drafts of a game that cannot be deleted', async () => {
    const [stuck, other] = [await startGame(), await startGame()];
    keepDrafts(app.services, stuck);
    keepDrafts(app.services, other);
    const deleteGame = app.db.deleteGame;
    app.db.deleteGame = (id) => (id === stuck.id ? Promise.reject(new Error('disk full')) : deleteGame(id));

    await expect(app.services.games.deleteMany([stuck.id, other.id])).rejects.toThrow('1 of 2 games not deleted');

    expect(draftsKept(app.services, stuck)).toEqual(['round', 'match', 'order', 'sheet', 'points']);
    expect(draftsKept(app.services, other)).toEqual([]);
  });

  it('leaves no trace of a deleted game, running or finished', async () => {
    const running = await startGame();
    const done = await startGame(QUICK_RULES);
    await app.services.games.finish(done.id);
    const settingsBefore = [...app.db.tables.meta.entries()];

    await app.services.games.delete(running.id);
    await app.services.games.delete(done.id);

    expect(app.store.getState().games).toEqual([]);
    expect([...app.db.tables.games.keys()]).toEqual([]);
    expect([...app.db.tables.meta.entries()]).toEqual(settingsBefore);
  });

  it('deletes several games, finished or running', async () => {
    const [first, second] = [await startGame(), await startGame()];
    const done = await startGame(QUICK_RULES);
    await app.services.games.finish(done.id);

    await app.services.games.deleteMany([first.id, second.id, done.id]);

    expect(app.store.getState().games).toEqual([]);
    expect([...app.db.tables.games.keys()]).toEqual([]);
  });

  it('deletes the games one at a time, in the order given', async () => {
    const [first, second, third] = [await startGame(), await startGame(), await startGame()];
    const deletedIds: string[] = [];
    const deleteGame = app.db.deleteGame;
    app.db.deleteGame = async (id) => {
      deletedIds.push(id);
      await Promise.resolve();
      await deleteGame(id);
    };

    await app.services.games.deleteMany([third.id, first.id, second.id]);

    expect(deletedIds).toEqual([third.id, first.id, second.id]);
  });

  it('deletes the other games when one cannot be deleted, then reports it with its cause', async () => {
    const [first, stuck, last] = [await startGame(), await startGame(), await startGame()];
    const deleteGame = app.db.deleteGame;
    app.db.deleteGame = (id) => (id === stuck.id ? Promise.reject(new Error('disk full')) : deleteGame(id));

    const deletion = app.services.games.deleteMany([first.id, stuck.id, last.id]);

    await expect(deletion).rejects.toThrow('1 of 3 games not deleted');
    expect(app.store.getState().games.map((g) => g.id)).toEqual([stuck.id]);
    await expect(deletion).rejects.toMatchObject({
      cause: [expect.objectContaining({ message: `Game ${stuck.id} not deleted`, cause: expect.objectContaining({ message: 'disk full' }) })],
    });
  });

  it('reports every game that cannot be deleted, not only the first', async () => {
    const games = [await startGame(), await startGame(), await startGame()];
    app.db.deleteGame = () => Promise.reject(new Error('disk full'));

    const deletion = app.services.games.deleteMany(games.map((g) => g.id));

    await expect(deletion).rejects.toThrow('3 of 3 games not deleted');
    await expect(deletion).rejects.toMatchObject({ cause: games.map((g) => expect.objectContaining({ message: `Game ${g.id} not deleted` })) });
    expect(app.store.getState().games).toHaveLength(3);
  });
});

describe('guests', () => {
  it('turns a guest into a registered player', async () => {
    const game = await startGame();
    const [guest] = seatsOf(game);

    await app.services.games.registerGuest(game.id, guest);

    const seat = gameInStore(game.id)?.participants[0];
    const player = required(
      app.store.getState().players.find((p) => p.name === 'J1'),
      'player J1'
    );
    expect(seat?.playerId).toBe(player.id);
    expect(seat?.guestName).toBeUndefined();
  });

  it('links the seat on a retry when the game could not be saved after the player was', async () => {
    const game = await startGame();
    const [guest] = seatsOf(game);
    const saveGame = app.db.saveGame;
    app.db.saveGame = () => Promise.reject(new Error('disk full'));
    await expect(app.services.games.registerGuest(game.id, guest)).rejects.toThrow('disk full');
    app.db.saveGame = saveGame;

    await app.services.games.registerGuest(game.id, guest);

    expect(app.store.getState().players.map((p) => p.name)).toEqual(['J1']);
    expect(gameInStore(game.id)?.participants[0]?.playerId).toBe(app.store.getState().players[0]?.id);
  });

  it('gives a registered guest an avatar of the colour they showed', async () => {
    const game = await startGame();
    const [guest] = seatsOf(game);

    await app.services.games.registerGuest(game.id, guest, 4);

    expect(avatarPlace(required(app.store.getState().players[0], 'the registered guest').avatar)).toBe(4);
  });

  it('refuses a seat that is no guest, and writes nothing', async () => {
    const game = await startGame();
    const [guest] = seatsOf(game);
    await app.services.games.registerGuest(game.id, guest);
    const saved = app.db.stored('games', game.id);

    await expect(app.services.games.registerGuest(game.id, guest)).rejects.toThrow(`Seat ${guest} of game ${game.id} is not a guest`);
    await expect(app.services.games.registerGuest(game.id, toParticipantId('nobody'))).rejects.toThrow('is not a guest');
    expect(app.db.stored('games', game.id)).toEqual(saved);
  });

  it('links a guest to the player who already has the name', async () => {
    const ana = await app.services.players.save({ name: 'j1', avatar: 'superhero' });
    const game = await startGame();
    const [guest] = seatsOf(game);

    await app.services.games.registerGuest(game.id, guest);

    expect(gameInStore(game.id)?.participants[0]?.playerId).toBe(ana.id);
    expect(app.store.getState().players).toHaveLength(1);
  });

  it('refuses to link a guest to a player of the same name already at the table', async () => {
    const ana = await app.services.players.save({ name: 'Ana', avatar: 'superhero' });
    const game = await app.services.games.start({
      templateId: null,
      name: 'Test',
      rules: MILLE,
      participants: [
        { playerId: ana.id, color: 0 },
        { guestName: 'ana', color: 1 },
      ],
    });
    const guest = required(game.participants[1], 'the guest').id;

    await expect(app.services.games.registerGuest(game.id, guest)).rejects.toThrow(new DomainError('nameTaken'));
    expect(gameInStore(game.id)?.participants[1]).toMatchObject({ guestName: 'ana' });
  });
});

describe('players joining and leaving', () => {
  const OPEN: Rules = { ...QUICK_RULES, minPlayers: 2, maxPlayers: 5 };

  it('seats a guest last and saves the game so it loads back', async () => {
    const game = await startGame(OPEN, 2);

    await app.services.games.addSeat(game.id, { guestName: ' Cléo ' });

    const saved = required(gameInStore(game.id), 'game');
    expect(saved.participants.map((p) => p.guestName)).toEqual(['J1', 'J2', 'Cléo']);
    expect(decodeGame(app.db.stored('games', game.id))).toEqual({ ok: true, value: saved });
  });

  it('seats a registered player in the colour of their avatar', async () => {
    const ana = await app.services.players.save({ name: 'Ana', avatar: 'wizard' });
    const game = await startGame(OPEN, 2);

    await app.services.games.addSeat(game.id, { playerId: ana.id });

    expect(gameInStore(game.id)?.participants.at(-1)).toMatchObject({ playerId: ana.id, color: avatarPlace('wizard') });
  });

  it('counts a seat added after some rounds as no points in them', async () => {
    const game = await startGame(OPEN, 2);
    const [a, b] = firstOf(idsOf(game), 2, 'seats');
    await app.services.games.submitRound(game.id, { [a]: 5, [b]: 8 });

    await app.services.games.addSeat(game.id, { guestName: 'Cléo' });

    expect(gameInStore(game.id)?.rounds).toEqual([{ index: 1, scores: { [a]: 5, [b]: 8 } }]);
  });

  it('takes a seat out with its points and saves the game so it loads back', async () => {
    const game = await startGame({ ...OPEN, minPlayers: 1 }, 3);
    const [a, b, c] = seatsOf(game);
    await app.services.games.submitRound(game.id, { [a]: 5, [b]: 8, [c]: 1 });

    await app.services.games.removeSeat(game.id, b);

    const saved = required(gameInStore(game.id), 'game');
    expect(idsOf(saved)).toEqual([a, c]);
    expect(saved.rounds).toEqual([{ index: 1, scores: { [a]: 5, [c]: 1 } }]);
    expect(decodeGame(app.db.stored('games', game.id))).toEqual({ ok: true, value: saved });
  });

  it('ends the game, with its titles, when the only seat left to play the last turn leaves', async () => {
    const game = await startGame({ ...OPEN, targetScore: 100, onTarget: 'oneMoreRound' }, 3);
    const [a, b, c] = seatsOf(game);
    await app.services.games.submitRound(game.id, { [a]: 10, [b]: 100, [c]: 20 });
    expect(gameInStore(game.id)?.status).toBe('running');

    await app.services.games.removeSeat(game.id, a);

    expect(gameInStore(game.id)).toMatchObject({ status: 'finished', endReason: 'target', titles: { [b]: expect.anything() } });
    expect(app.db.stored('games', game.id)).toEqual(gameInStore(game.id));
  });

  it('refuses a guest named like one at the table and writes nothing', async () => {
    const game = await startGame(OPEN, 2);
    const saved = app.db.stored('games', game.id);

    await expect(app.services.games.addSeat(game.id, { guestName: 'j1' })).rejects.toThrow(new DomainError('nameTaken'));
    expect(app.db.stored('games', game.id)).toEqual(saved);
  });

  it('refuses a player who is not registered, and a game that is gone', async () => {
    const game = await startGame(OPEN, 2);

    await expect(app.services.games.addSeat(game.id, { playerId: toPlayerId('nobody') })).rejects.toThrow('is not registered');
    await expect(app.services.games.addSeat(toGameId('gone'), { guestName: 'Cléo' })).rejects.toThrow(new DomainError('gameNotFound'));
  });
});

describe('an end-of-game sheet', () => {
  const LINES: Rules = { ...QUICK_RULES, finalScoring: true, sheetLines: [{ id: 'trees' }, { id: 'fields' }] };

  it('saves the round its lines score, ends the game, and reads back from storage', async () => {
    const game = await startGame(LINES, 2);
    const [a, b] = seatIdsOf(game, 2);
    const sheet = { [a]: { trees: 7, fields: 5 }, [b]: { trees: 3 } };

    const next = await app.services.games.submitSheet(game.id, sheet);

    expect(next.rounds).toEqual([{ index: 1, scores: { [a]: 12, [b]: 3 }, sheet }]);
    expect(next.status).toBe('finished');
    expect(decodeGame(app.db.stored('games', game.id))).toEqual({ ok: true, value: next });
  });

  it('scores the round again from a corrected sheet, the game still over', async () => {
    const game = await startGame(LINES, 2);
    const [a, b] = seatIdsOf(game, 2);
    await app.services.games.submitSheet(game.id, { [a]: { trees: 7 }, [b]: { trees: 3 } });

    const next = await app.services.games.submitSheet(game.id, { [a]: { trees: 1 }, [b]: { trees: 8 } }, 1);

    expect(next.rounds).toHaveLength(1);
    expect(next.rounds[0]?.scores).toEqual({ [a]: 1, [b]: 8 });
    expect(next.status).toBe('finished');
  });
});
