import { guideText } from '@/catalog/guides';
import { CATALOG } from '@/catalog/list';
import { beforeEach, describe, expect, it } from '@jest/globals';
import { appendDeal } from '@/domain/game/dealRounds';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { DealRecord, Game, Rules } from '@/domain/game/types';
import type { Announcement } from '@/domain/rulesets/belote/belote';
import type { Rematch } from '@/services/games/createGamesService';
import { aDeal } from '@/test/aDeal';
import { draftsKept, keepDrafts } from '@/test/gameDrafts';
import { seatIdsOf } from '@/test/seats';
import type { TestApp } from '@/test/testApp';
import { createTestApp } from '@/test/testApp';
import { decodeGame } from '@/domain/decode/decodeGame';
import { firstOf, required } from '@/test/required';
import { DomainError } from '@/domain/errors';
import type { ParticipantId } from '@/domain/game/ids';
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
  it('refuses to replace or delete a round the game does not have, and writes nothing', async () => {
    const game = await startGame();
    const [a, b, c] = seatsOf(game);
    const played = await app.services.games.submitRound(game.id, { [a]: 100, [b]: 0, [c]: 0 });

    await expect(app.services.games.submitRound(game.id, { [a]: 1, [b]: 0, [c]: 0 }, { replaceIndex: 2 })).rejects.toThrow('Round 2');
    await expect(app.services.games.deleteRound(game.id, 0)).rejects.toThrow('Round 0');

    expect(app.db.stored('games', game.id)).toEqual(played);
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
      it('refuses a round whose deal the scoring no longer gives its scores', async () => {
        const game = await dealtGame(100);
        const [a] = seatIdsOf(game, 1);
        app.store.getState().putGame({ ...game, rulesSnapshot: { ...game.rulesSnapshot, belote: { roundToTen: true } } });

        await expect(app.services.games.replaceDeal(game.id, 1, aDeal({ taker: a }))).rejects.toMatchObject({ key: 'dealDiverged' });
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
    });

    it('puts a deleted round back, deal included', async () => {
      const game = await dealtGame(100, 110, 120);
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

  it('keeps the reason a game ended for when it is finished again', async () => {
    const game = await startGame();
    const [a, b, c] = seatsOf(game);
    await app.services.games.submitRound(game.id, { [a]: 7000, [b]: 0, [c]: 0 });

    await app.services.games.finish(game.id);

    expect(gameInStore(game.id)).toMatchObject({ status: 'finished', endReason: 'target' });
  });

  it('refuses to resume a game its rules ended, which a correction reopens instead', async () => {
    const game = await startGame();
    const [a, b, c] = seatsOf(game);
    await app.services.games.submitRound(game.id, { [a]: 7000, [b]: 0, [c]: 0 });

    await expect(app.services.games.resume(game.id)).rejects.toThrow('was not ended by hand');
    expect(gameInStore(game.id)?.status).toBe('finished');
  });
});

describe('the catalogue entry a game carries (decision 0032)', () => {
  it('is absent for a quick game', async () => {
    const game = await startGame();

    expect(game).not.toHaveProperty('catalogId');
    expect(app.db.stored('games', game.id)).not.toHaveProperty('catalogId');
  });
});

describe('rematch', () => {
  /** The table and rules a rematch of `game` is given, untouched. */
  const asPlayed = (game: Readonly<Game>): Rematch => ({ locale: 'fr', rules: game.rulesSnapshot, participants: game.participants });

  describe('of a catalogue game', () => {
    const skyjo = required(
      CATALOG.find((g) => g.id === 'skyjo'),
      'Skyjo in the catalogue'
    );
    const input = { name: 'Skyjo', rules: skyjo.rules, participants: [{ guestName: 'Ana', color: 0 }] };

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

describe('dealer', () => {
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
});

describe('guests', () => {
  it('refuses a seat that is no guest, and writes nothing', async () => {
    const game = await startGame();
    const [guest] = seatsOf(game);
    await app.services.games.registerGuest(game.id, guest);
    const saved = app.db.stored('games', game.id);

    await expect(app.services.games.registerGuest(game.id, guest)).rejects.toThrow(`Seat ${guest} of game ${game.id} is not a guest`);
    await expect(app.services.games.registerGuest(game.id, toParticipantId('nobody'))).rejects.toThrow('is not a guest');
    expect(app.db.stored('games', game.id)).toEqual(saved);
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

  it('refuses a player who is not registered, and a game that is gone', async () => {
    const game = await startGame(OPEN, 2);

    await expect(app.services.games.addSeat(game.id, { playerId: toPlayerId('nobody') })).rejects.toThrow('is not registered');
    await expect(app.services.games.addSeat(toGameId('gone'), { guestName: 'Cléo' })).rejects.toThrow(new DomainError('gameNotFound'));
  });
});
