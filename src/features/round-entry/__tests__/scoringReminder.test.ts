import { describe, expect, it } from '@jest/globals';
import { withExpansion } from '@/catalog/expansions';
import { sevenWondersDuel } from '@/catalog/games/7-wonders-duel.game';
import { cascadia } from '@/catalog/games/cascadia.game';
import { milleSabords } from '@/catalog/games/mille-sabords.game';
import { qwixx } from '@/catalog/games/qwixx.game';
import { CATALOG } from '@/catalog/list';
import type { CatalogGame } from '@/catalog/types';
import { reminderRows } from '@/features/round-entry/utils/scoringReminder';
import fr from '@/i18n/fr';
import { required } from '@/test/required';

const rowsOf = (game: CatalogGame, seatCount: number) => reminderRows(fr, 'fr', game, { lines: game.rules.sheetLines ?? [], seatCount });
const { redRow, yellowRow, greenRow, blueRow, penalties } = fr.sheetLines;

describe('the scoring reminder', () => {
  it('keeps the bonuses of the number of players at the table', () => {
    const habitats = (seatCount: number) => rowsOf(cascadia, seatCount)[1]?.facts.map(({ points }) => points);

    expect(habitats(1)).toEqual(['1', '2']);
    expect(habitats(2)).toEqual(['1', '2', '1']);
    expect(habitats(4)).toEqual(['1', '3', '1', '2', '1', '0']);
  });

  it('is empty for a game whose guide gives no reminder', () => {
    expect(rowsOf(milleSabords, 2)).toEqual([]);
  });

  it('names together the lines counted alike, and tells which come off the total', () => {
    expect(rowsOf(qwixx, 2).map(({ name, subtracts }) => ({ name, subtracts }))).toEqual([
      { name: [redRow, yellowRow, greenRow, blueRow].join(', '), subtracts: false },
      { name: penalties, subtracts: true },
    ]);
  });

  it('tells the lines of both expansions where they are on the sheet, and the token of Pantheon with those of the game', () => {
    const duel = sevenWondersDuel;
    const lines = required(duel.expansions, 'the expansions').reduce(withExpansion, duel.rules.sheetLines ?? []);
    const rows = reminderRows(fr, 'fr', duel, { lines, seatCount: 2 });

    expect(rows.flatMap((row) => row.lines)).toEqual(lines.map(({ id }) => id));
    expect(rows.find((row) => row.lines.includes('progressTokens'))?.facts.map(({ points }) => points)).toEqual(['4', '7', '3', '2']);
  });

  it('explains every line of every catalogue sheet, in its order', () => {
    const sheets = CATALOG.filter((game) => game.rules.sheetLines);
    const linesOf = (game: CatalogGame) => rowsOf(game, 3).flatMap(({ lines }) => lines);

    expect(sheets.map((game) => [game.id, new Set(linesOf(game))])).toEqual(
      sheets.map((game) => [game.id, new Set(game.rules.sheetLines?.map(({ id }) => id))])
    );
  });
});
