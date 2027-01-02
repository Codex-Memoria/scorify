import { describe, expect, it } from '@jest/globals';
import { readdirSync } from 'fs';
import { join } from 'path';
import { CATALOG } from '@/catalog/list';
import type { EntrySheet } from '@/domain/game/entrySheet';
import { entrySheet } from '@/domain/game/entrySheet';
import { toParticipantId } from '@/domain/game/ids';

/** The rules folder holding the pure functions behind each entry sheet; a win is `scoresForSeat` with 1 point, so `wins` has none. */
const RULESET_OF: Readonly<Record<Exclude<EntrySheet, 'final' | 'round' | 'wins'>, string>> = {
  tarot: 'tarot',
  milleBornes: 'mille-bornes',
  uno: 'uno',
  skyjo: 'skyjo',
  hearts: 'hearts',
  yams: 'yams',
  finishOrder: 'finishOrder',
  molkky: 'molkky',
  darts: 'darts',
  babyfoot: 'match',
  pingPong: 'match',
  perPoint: 'match',
  mene: 'mene',
  manille: 'manille',
  klaverjas: 'klaverjas',
  skat: 'skat',
  doppelkopf: 'doppelkopf',
  belote: 'belote',
};

/** Seats at which the game is played: teams count as one seat each. */
const seatsOf = ({ teamPlay, minPlayers }: { teamPlay?: boolean; minPlayers?: number }): number => (teamPlay ? 2 : (minPlayers ?? 2));

const withCalculator = CATALOG.filter((g) => g.rules.calculator !== undefined);

describe('game calculators', () => {
  it.each(withCalculator.map((g) => [g.id, g] as const))('opens a calculator sheet for %s', (_id, game) => {
    const participants = Array.from({ length: seatsOf(game.rules) }, (_, i) => ({ id: toParticipantId(`s${i}`), guestName: `J${i}`, color: i }));

    expect(['round', 'final']).not.toContain(entrySheet({ rulesSnapshot: game.rules, participants, rounds: [] }));
  });

  it.each(Object.entries(RULESET_OF))('has tests for the %s sheet’s rules', (_sheet, folder) => {
    const tests = readdirSync(join(__dirname, '..', folder, '__tests__')).filter((f) => f.endsWith('.test.ts'));

    expect(tests).not.toEqual([]);
  });
});
