import { describe, expect, it } from '@jest/globals';
import { CALCULATORS, traitsOf } from '@/domain/game/calculators';
import { canChooseCounting } from '@/domain/game/counting';
import { canEditRound } from '@/domain/game/rounds';
import { canChooseQuickButtons, canFloorTotals } from '@/domain/game/scoring';
import { isTableOpen } from '@/domain/game/seats';
import { canChooseTargetEnd } from '@/domain/game/targetEnd';
import type { Calculator } from '@/domain/game/types';
import { aGame } from '@/test/aGame';
import { keysOf } from '@/lib/records';

const calculators: readonly Calculator[] = keysOf(CALCULATORS);

describe('what a calculator is', () => {
  it('scores again by hand every round but the ones that follow from a record', () => {
    expect(calculators.filter((calculator) => !canEditRound({ calculator }))).toEqual([
      'yams',
      'babyfoot',
      'pingPong',
      'perPoint',
      'molkky',
      'darts',
    ]);
  });

  it('opens its table to joiners and leavers for the sheets that work whatever the number of seats', () => {
    const open = calculators.filter((calculator) => isTableOpen(aGame({ rules: { calculator } })));

    expect(open).toEqual(['uno', 'unoFlip', 'skyjo', 'wins']);
  });

  it('floors totals and chooses what reaching the target does in free entry alone', () => {
    expect(canFloorTotals({ allowNegative: true })).toBe(true);
    expect(canChooseTargetEnd({ targetScore: 500 })).toBe(true);
    expect(calculators.filter((calculator) => canFloorTotals({ allowNegative: true, calculator }))).toEqual([]);
    expect(calculators.filter((calculator) => canChooseTargetEnd({ targetScore: 500, calculator }))).toEqual([]);
  });

  it('lets free entry, wins, finish order and point by point change how the game is counted, and no other', () => {
    expect(canChooseCounting({})).toBe(true);
    expect(calculators.filter((calculator) => canChooseCounting({ calculator }))).toEqual(['wins', 'finishOrder', 'perPoint']);
  });

  it('lets every calculator but Manille choose its quick buttons', () => {
    expect(canChooseQuickButtons({})).toBe(true);
    expect(calculators.filter((calculator) => !canChooseQuickButtons({ calculator }))).toEqual(['manille']);
  });

  it('calls a round a visit for darts alone, and limits its rounds for every calculator but darts, point by point and finish order', () => {
    expect(traitsOf({}).roundNoun).toBe('round');
    expect(calculators.filter((calculator) => traitsOf({ calculator }).roundNoun === 'visit')).toEqual(['darts']);
    expect(calculators.filter((calculator) => !traitsOf({ calculator }).roundLimit)).toEqual(['finishOrder', 'perPoint', 'darts']);
  });

  it('counts a round as one seat’s turn for the games thrown or scored one seat at a time', () => {
    expect(traitsOf({}).turnPerSeat).toBe(false);
    expect(calculators.filter((calculator) => traitsOf({ calculator }).turnPerSeat)).toEqual(['perPoint', 'molkky', 'darts']);
  });

  it('draws the running total alone, rounds numbered plainly, for the games of points, ends and matches', () => {
    expect(traitsOf({}).runningTotalChart).toBe(false);
    expect(calculators.filter((calculator) => traitsOf({ calculator }).runningTotalChart)).toEqual([
      'petanque',
      'palet',
      'babyfoot',
      'pingPong',
      'perPoint',
    ]);
  });

  it('makes the sheet the game’s screen for the point race alone', () => {
    expect(traitsOf({}).sheetIsScreen).toBe(false);
    expect(calculators.filter((calculator) => traitsOf({ calculator }).sheetIsScreen)).toEqual(['perPoint']);
  });

  it('keeps the deal of a round for Belote and Coinche alone', () => {
    expect(traitsOf({}).keepsDeal).toBe(false);
    expect(calculators.filter((calculator) => traitsOf({ calculator }).keepsDeal)).toEqual(['belote', 'coinche']);
  });

  it('offers to draw who starts everywhere but table football and the point race', () => {
    expect(traitsOf({}).startDraw).toBe(true);
    expect(calculators.filter((calculator) => !traitsOf({ calculator }).startDraw)).toEqual(['babyfoot', 'perPoint']);
  });

  it('names the winner by the ranking, but for darts by nobody', () => {
    expect(traitsOf({}).winnerBy).toBe('ranking');
    expect(calculators.filter((calculator) => traitsOf({ calculator }).winnerBy !== 'ranking')).toEqual(['darts']);
    expect(traitsOf({ calculator: 'darts' }).winnerBy).toBe('nobody');
  });
});
