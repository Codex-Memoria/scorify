import { describe, expect, it } from '@jest/globals';
import { toGameId } from '@/domain/game/ids';
import { rowSelectionOf, selectedGames, toggleSelected } from '@/features/history/utils/historySelection';

const A = toGameId('a');
const B = toGameId('b');
const C = toGameId('c');
const games = [A, B, C].map((id) => ({ id }));

describe('toggling a game of the history', () => {
  it('starts selecting with that game when nothing is selected yet', () => {
    expect(toggleSelected(undefined, A)).toEqual(new Set([A]));
  });

  it('selects a game that is not selected, keeping the others', () => {
    expect(toggleSelected(new Set([A]), B)).toEqual(new Set([A, B]));
  });

  it('deselects a game that is selected, and keeps selecting with none left', () => {
    expect(toggleSelected(new Set([A, B]), A)).toEqual(new Set([B]));
    expect(toggleSelected(new Set([A]), A)).toEqual(new Set());
  });

  it('leaves the selection it was given untouched', () => {
    const selected = new Set([A]);

    toggleSelected(selected, B);

    expect(selected).toEqual(new Set([A]));
  });
});

describe('the games selected', () => {
  it('are none while games are only browsed', () => {
    expect(selectedGames(undefined, games)).toEqual([]);
  });

  it('are those of the selection among the games shown, in their order', () => {
    expect(selectedGames(new Set([C, A]), games)).toEqual([{ id: A }, { id: C }]);
  });

  it('leave out a selected game that is hidden or gone', () => {
    expect(selectedGames(new Set([A, toGameId('gone')]), [{ id: A }])).toEqual([{ id: A }]);
  });
});

describe('the row of a game', () => {
  it('is off while games are only browsed', () => {
    expect(rowSelectionOf(undefined, { id: A })).toBe('off');
  });

  it('is checked when selected and unchecked otherwise, while games are selected', () => {
    expect(rowSelectionOf(new Set([A]), { id: A })).toBe('checked');
    expect(rowSelectionOf(new Set([A]), { id: B })).toBe('unchecked');
  });
});
