import { describe, expect, it } from '@jest/globals';
import { decodeTrialLedger } from '@/domain/decode/decodeTrialLedger';
import { toGameId, toPlayerId } from '@/domain/game/ids';

describe('decodeTrialLedger', () => {
  it('reads the game and the players noted', () => {
    const ledger = decodeTrialLedger(JSON.stringify({ gameId: 'g1', playerIds: ['p1', 'p2'] }));

    expect(ledger).toEqual({ ok: true, value: { gameId: toGameId('g1'), playerIds: [toPlayerId('p1'), toPlayerId('p2')] } });
  });

  it('reads the player the user chose not to keep, which a ledger written before that choice does not have', () => {
    const ledger = decodeTrialLedger(JSON.stringify({ gameId: 'g1', playerIds: [], droppedPlayerId: 'me' }));

    expect(ledger).toEqual({ ok: true, value: { gameId: toGameId('g1'), playerIds: [], droppedPlayerId: toPlayerId('me') } });
  });

  it('refuses a dropped player that is not text, naming the field', () => {
    const ledger = decodeTrialLedger(JSON.stringify({ gameId: 'g1', playerIds: [], droppedPlayerId: 3 }));

    expect(ledger).toMatchObject({ ok: false, error: { message: expect.stringContaining('droppedPlayerId') } });
  });

  it('refuses text that is not JSON', () => {
    expect(decodeTrialLedger('{').ok).toBe(false);
  });

  it('refuses a ledger without a game, naming the field', () => {
    const ledger = decodeTrialLedger(JSON.stringify({ playerIds: [] }));

    expect(ledger).toMatchObject({ ok: false, error: { message: expect.stringContaining('gameId') } });
  });

  it('refuses a player id that is not text, naming where', () => {
    const ledger = decodeTrialLedger(JSON.stringify({ gameId: 'g1', playerIds: ['p1', 2] }));

    expect(ledger).toMatchObject({ ok: false, error: { message: expect.stringContaining('playerIds[1]') } });
  });
});
